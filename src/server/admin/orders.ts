import "server-only";
import type { OrderStatus } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { nextStatuses, orderStatusLabels } from "@/lib/orders";
import { escapeLike } from "@/server/catalog/queries";
import { db } from "@/server/db";
import { lockProducts } from "@/server/orders/lock-products";
import { money } from "@/server/orders/queries";
import { ADMIN_PAGE_SIZE, paginate } from "./paginate";

export type AdminOrderFilters = {
  search: string;
  status: OrderStatus | null;
  page: number;
  userId?: string;
};

const listFields = {
  orderNumber: true,
  status: true,
  total: true,
  createdAt: true,
  firstName: true,
  lastName: true,
  email: true,
} satisfies Prisma.OrderSelect;

/** Every word must appear in the order number, the name or the email. */
function toWhere({ search, status, userId }: AdminOrderFilters): Prisma.OrderWhereInput {
  return {
    ...(status && { status }),
    userId,
    AND: search.split(" ").filter(Boolean).map((word) => {
      const contains = { contains: escapeLike(word), mode: "insensitive" } as const;
      return {
        OR: [
          { orderNumber: contains },
          { firstName: contains },
          { lastName: contains },
          { email: contains },
        ],
      };
    }),
  };
}

export async function getAdminOrders(filters: AdminOrderFilters) {
  const where = toWhere(filters);
  const result = await paginate(filters.page, db.order.count({ where }), (skip) =>
    db.order.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip,
      take: ADMIN_PAGE_SIZE,
      select: listFields,
    }),
  );
  return {
    ...result,
    rows: result.rows.map(({ total, ...order }) => ({ ...order, total: money(total) })),
  };
}

export type AdminOrderRow = Awaited<ReturnType<typeof getAdminOrders>>["rows"][number];

const reachedAt = {
  CONFIRMED: "confirmedAt",
  PROCESSING: "processingAt",
  SHIPPED: "shippedAt",
  DELIVERED: "deliveredAt",
  CANCELLED: "cancelledAt",
} as const satisfies Partial<Record<OrderStatus, keyof Prisma.OrderUpdateInput>>;

export type StatusChange = "saved" | "changed" | "invalid";

/**
 * Moves an order to its next status and tells the customer. `from` is the status the
 * administrator saw: if someone else was faster, nothing happens. Cancelling returns
 * the products to the stock, in the same transaction and therefore exactly once.
 */
export function changeOrderStatus(orderNumber: string, from: OrderStatus, to: OrderStatus) {
  return db.$transaction(
    async (tx): Promise<StatusChange> => {
      await tx.$queryRaw`
        SELECT "id" FROM "orders" WHERE "orderNumber" = ${orderNumber} FOR UPDATE`;
      const order = await tx.order.findUnique({
        where: { orderNumber },
        select: {
          id: true,
          userId: true,
          status: true,
          items: { select: { productId: true, quantity: true } },
        },
      });
      if (!order || order.status !== from) return "changed";
      if (to === "PENDING" || !nextStatuses[from].includes(to)) return "invalid";

      if (to === "CANCELLED") {
        const items = order.items.flatMap(({ productId, quantity }) =>
          productId ? [{ productId, quantity }] : [],
        );
        await lockProducts(tx, items.map(({ productId }) => productId));
        for (const { productId, quantity } of items) {
          await tx.product.update({
            where: { id: productId },
            data: { stock: { increment: quantity }, soldCount: { decrement: quantity } },
            select: { id: true },
          });
        }
      }
      await tx.order.update({
        where: { id: order.id },
        data: { status: to, [reachedAt[to]]: new Date() },
        select: { id: true },
      });
      await tx.notification.create({
        data: {
          userId: order.userId,
          orderId: order.id,
          type: "ORDER_STATUS_CHANGED",
          title: "Statusi i porosisë ndryshoi",
          message: `Porosia ${orderNumber}: ${orderStatusLabels[to]}.`,
        },
      });
      return "saved";
    },
    { maxWait: 10_000, timeout: 20_000 },
  );
}
