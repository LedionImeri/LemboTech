import "server-only";
import { randomInt } from "node:crypto";
import { cartTotals, fromCents, quantityLimit } from "@/lib/cart";
import { createOrderNumber } from "@/lib/orders";
import type { CheckoutInput, CheckoutMeta } from "@/lib/validation/checkout";
import { db } from "@/server/db";
import { lockProducts } from "./lock-products";

export type PlacedOrder =
  | { status: "placed"; orderNumber: string }
  /** The cart is empty, or something in it can no longer be ordered as it is. */
  | { status: "empty" | "unavailable" }
  /** Prices or the cart changed after the customer saw the total. */
  | { status: "changed" };

/**
 * Turns the customer's cart into an order. Everything happens in one transaction:
 * either the order, the stock and the cart all change, or nothing does.
 */
export function placeOrder(
  userId: string,
  contact: CheckoutInput,
  { idempotencyKey, expectedTotal }: CheckoutMeta,
): Promise<PlacedOrder> {
  return db.$transaction(
    async (tx) => {
      // A second submit by the same customer waits here until the first is finished.
      await tx.$queryRaw`SELECT "id" FROM "carts" WHERE "userId" = ${userId}::uuid FOR UPDATE`;

      const existing = await tx.order.findUnique({
        where: { userId_idempotencyKey: { userId, idempotencyKey } },
        select: { orderNumber: true },
      });
      const items = await tx.cartItem.findMany({
        where: { cart: { userId } },
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        select: { productId: true, quantity: true },
      });
      if (existing) {
        // The answer to the first submit got lost. With new products in the cart it is
        // another order instead, which the customer has to look at first.
        return items.length === 0
          ? { status: "placed", orderNumber: existing.orderNumber }
          : { status: "changed" };
      }
      if (items.length === 0) return { status: "empty" };

      const products = await lockProducts(tx, items.map(({ productId }) => productId));
      const lines = items.map(({ productId, quantity }) => {
        const product = products.get(productId);
        return {
          productId,
          quantity,
          name: product?.name ?? "",
          image: product?.images[0] ?? null,
          price: product?.price.toFixed(2) ?? "0",
          limit: product?.isActive ? quantityLimit(product.stock) : 0,
        };
      });
      if (lines.some(({ quantity, limit }) => quantity > limit)) return { status: "unavailable" };

      const { subtotal, delivery, total } = cartTotals(lines);
      if (total !== expectedTotal) return { status: "changed" };

      const { id, orderNumber } = await tx.order.create({
        data: {
          ...contact,
          postalCode: contact.postalCode || null,
          notes: contact.notes || null,
          orderNumber: createOrderNumber(new Date(), (max) => randomInt(max)),
          userId,
          idempotencyKey,
          subtotal: fromCents(subtotal),
          deliveryFee: fromCents(delivery),
          total: fromCents(total),
          items: {
            create: lines.map(({ productId, quantity, name, image, price }) => ({
              productId,
              quantity,
              productName: name,
              productImage: image,
              unitPrice: price,
            })),
          },
        },
        select: { id: true, orderNumber: true },
      });
      await tx.notification.create({
        data: {
          userId,
          orderId: id,
          type: "ORDER_PLACED",
          title: "Porosia u regjistrua",
          message: `Porosia demo ${orderNumber} është në pritje të konfirmimit.`,
        },
      });
      for (const { productId, quantity } of lines) {
        await tx.product.update({
          where: { id: productId },
          data: { stock: { decrement: quantity }, soldCount: { increment: quantity } },
          select: { id: true },
        });
      }
      await tx.cartItem.deleteMany({ where: { cart: { userId } } });
      return { status: "placed", orderNumber };
    },
    // Many students may order the same product at once and have to wait for each other.
    { maxWait: 10_000, timeout: 20_000 },
  );
}
