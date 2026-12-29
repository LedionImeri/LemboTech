import "server-only";
import { isOrderNumber } from "@/lib/orders";
import { db } from "@/server/db";

export const ORDERS_PER_PAGE = 10;

export const money = (amount: { toFixed(digits: number): string }) => amount.toFixed(2) as `${number}`;

/** One page of a customer's own orders, newest first. */
export async function getOrders(userId: string, requestedPage = 1, pageSize = ORDERS_PER_PAGE) {
  const total = await db.order.count({ where: { userId } });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const orders = await db.order.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
    select: {
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      items: { select: { quantity: true } },
    },
  });
  return {
    total,
    page,
    pageCount,
    orders: orders.map(({ items, total, ...order }) => ({
      ...order,
      total: money(total),
      itemCount: items.reduce((sum, { quantity }) => sum + quantity, 0),
    })),
  };
}

export type OrderSummary = Awaited<ReturnType<typeof getOrders>>["orders"][number];

/** An order with everything in it. Null when it is not this customer's. */
export const getOrder = (userId: string, orderNumber: string) => findOrder({ orderNumber, userId });

/** Any customer's order. Only for pages that call `requireAdmin`. */
export const getOrderForAdmin = (orderNumber: string) => findOrder({ orderNumber });

async function findOrder(where: { orderNumber: string; userId?: string }) {
  if (!isOrderNumber(where.orderNumber)) return null;
  const order = await db.order.findFirst({
    where,
    omit: { idempotencyKey: true },
    include: {
      items: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          productName: true,
          productImage: true,
          unitPrice: true,
          quantity: true,
          product: { select: { slug: true, isActive: true } },
        },
      },
    },
  });
  if (!order) return null;

  const { items, subtotal, deliveryFee, total, ...details } = order;
  return {
    ...details,
    subtotal: money(subtotal),
    deliveryFee: money(deliveryFee),
    total: money(total),
    items: items.map(({ product, unitPrice, ...item }) => ({
      ...item,
      unitPrice: money(unitPrice),
      // Names and prices are those of the day of the order; the link leads to today's page.
      slug: product?.isActive ? product.slug : null,
    })),
  };
}

export type OrderDetailsData = NonNullable<Awaited<ReturnType<typeof getOrder>>>;

/** Where the customer's last order went, to fill in the next one. */
export function getLastDelivery(userId: string) {
  return db.order.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      city: true,
      street: true,
      postalCode: true,
    },
  });
}
