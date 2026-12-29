import "server-only";
import { lastDays } from "@/lib/chart";
import { db } from "@/server/db";
import { money } from "@/server/orders/queries";
import { LOW_STOCK } from "./products";

export const CHART_DAYS = 30;
const TOP_PRODUCTS = 5;

// Kosovo's time, so that an order after midnight counts for the right day.
const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Belgrade" });

/** Everything on the overview. Cancelled orders do not count as sales. */
export async function getOverview() {
  const sold = { status: { not: "CANCELLED" } } as const;
  const [sales, orders, pending, customers, products, lowStock, recentOrders, daily, top] =
    await Promise.all([
      db.order.aggregate({ where: sold, _sum: { total: true } }),
      db.order.count(),
      db.order.count({ where: { status: "PENDING" } }),
      db.user.count({ where: { role: "CUSTOMER" } }),
      db.product.count({ where: { isActive: true } }),
      db.product.findMany({
        where: { isActive: true, stock: { lte: LOW_STOCK } },
        orderBy: [{ stock: "asc" }, { name: "asc" }],
        take: 6,
        select: { id: true, name: true, stock: true },
      }),
      db.order.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 5,
        select: {
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      }),
      db.$queryRaw<{ day: string; total: string; orders: number }[]>`
        SELECT to_char("createdAt" AT TIME ZONE 'Europe/Belgrade', 'YYYY-MM-DD') AS "day",
               sum("total")::text AS "total", count(*)::int AS "orders"
        FROM "orders"
        WHERE "status" <> 'CANCELLED'
          AND "createdAt" > now() - make_interval(days => ${CHART_DAYS + 1}::int)
        GROUP BY 1`,
      db.$queryRaw<{ name: string; total: string; quantity: number }[]>`
        SELECT max(i."productName") AS "name", sum(i."unitPrice" * i."quantity")::text AS "total",
               sum(i."quantity")::int AS "quantity"
        FROM "order_items" i JOIN "orders" o ON o."id" = i."orderId"
        WHERE o."status" <> 'CANCELLED'
        GROUP BY coalesce(i."productId"::text, i."productName")
        ORDER BY sum(i."unitPrice" * i."quantity") DESC, 1
        LIMIT ${TOP_PRODUCTS}`,
    ]);

  const byDay = new Map(daily.map((row) => [row.day, row]));
  return {
    sales: money(sales._sum.total ?? 0),
    orders,
    pending,
    customers,
    products,
    lowStock,
    recentOrders: recentOrders.map(({ total, ...order }) => ({ ...order, total: money(total) })),
    dailySales: lastDays(localDay.format(new Date()), CHART_DAYS).map((day) => ({
      day,
      total: Number(byDay.get(day)?.total ?? 0),
      orders: byDay.get(day)?.orders ?? 0,
    })),
    topProducts: top.map((row) => ({ ...row, total: Number(row.total) })),
  };
}
