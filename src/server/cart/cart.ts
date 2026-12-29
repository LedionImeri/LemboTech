import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";
import type { Prisma } from "@/generated/prisma/client";
import {
  MAX_LINES,
  cartTotals,
  parseGuestCart,
  quantityLimit,
  serializeGuestCart,
} from "@/lib/cart";
import type { Quantities } from "@/lib/cart";
import { getCurrentUser } from "@/server/auth/session";
import { cardFields, toCard } from "@/server/catalog/queries";
import { db } from "@/server/db";

/** Holds product ids and quantities only. Prices always come from the database. */
const GUEST_CART = "lembotech-shporta";

const readGuestCart = async () => parseGuestCart((await cookies()).get(GUEST_CART)?.value);

async function writeGuestCart(quantities: Quantities) {
  const store = await cookies();
  if (quantities.size === 0) {
    store.delete(GUEST_CART);
    return;
  }
  store.set(GUEST_CART, serializeGuestCart(quantities), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 30 * 24 * 60 * 60,
  });
}

const toQuantities = (items: { productId: string; quantity: number }[]): Quantities =>
  new Map(items.map(({ productId, quantity }) => [productId, quantity]));

const itemQuery = {
  orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  select: { productId: true, quantity: true },
} satisfies Prisma.CartItemFindManyArgs;

/** The visitor's cart with current prices and stock. */
export const getCart = cache(async () => {
  await io();
  const user = await getCurrentUser();
  const quantities = user
    ? toQuantities(await db.cartItem.findMany({ where: { cart: { userId: user.id } }, ...itemQuery }))
    : await readGuestCart();

  const products =
    quantities.size === 0
      ? []
      : await db.product.findMany({
          where: { id: { in: [...quantities.keys()] } },
          select: { ...cardFields, isActive: true },
        });
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines = [...quantities].flatMap(([id, quantity]) => {
    const row = byId.get(id);
    if (!row) return [];
    const { isActive, ...product } = row;
    // Zero when it is sold out or no longer sold.
    const limit = isActive ? quantityLimit(product.stock) : 0;
    return [{ product: toCard(product), quantity, limit, isActive }];
  });
  return {
    isGuest: user === null,
    lines,
    canCheckout: lines.length > 0 && lines.every(({ quantity, limit }) => quantity <= limit),
    count: lines.reduce((sum, { quantity }) => sum + quantity, 0),
    ...cartTotals(lines.map(({ product, ...line }) => ({ ...line, price: product.price }))),
  };
});

export type CartLine = Awaited<ReturnType<typeof getCart>>["lines"][number];

/** Runs `change` on a customer's cart, one change at a time per customer. */
function withUserCart<Result>(
  userId: string,
  change: (tx: Prisma.TransactionClient, cartId: string, quantities: Quantities) => Promise<Result>,
) {
  return db.$transaction(async (tx) => {
    const { id } = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true },
    });
    // Two quick clicks must not both start from the same old quantity.
    await tx.$queryRaw`SELECT "id" FROM "carts" WHERE "id" = ${id}::uuid FOR UPDATE`;
    const items = await tx.cartItem.findMany({ where: { cartId: id }, ...itemQuery });
    return change(tx, id, toQuantities(items));
  });
}

const saveItem = (
  tx: Prisma.TransactionClient,
  cartId: string,
  productId: string,
  quantity: number,
) =>
  tx.cartItem.upsert({
    where: { cartId_productId: { cartId, productId } },
    create: { cartId, productId, quantity },
    update: { quantity },
  });

export type CartChange =
  | { status: "saved" | "limited"; quantity: number }
  | { status: "unavailable" | "full" };

/**
 * Sets a product's quantity to whatever `next` makes of the current one. The result
 * never exceeds the stock; "limited" says that it had to be lowered.
 */
export async function changeQuantity(
  productId: string,
  next: (current: number) => number,
): Promise<CartChange> {
  const [user, product] = await Promise.all([
    getCurrentUser(),
    db.product.findFirst({ where: { id: productId, isActive: true }, select: { stock: true } }),
  ]);
  const limit = product ? quantityLimit(product.stock) : 0;
  if (limit === 0) return { status: "unavailable" };

  const decide = (quantities: Quantities): CartChange => {
    if (!quantities.has(productId) && quantities.size >= MAX_LINES) return { status: "full" };
    const wanted = next(quantities.get(productId) ?? 0);
    return wanted > limit
      ? { status: "limited", quantity: limit }
      : { status: "saved", quantity: wanted };
  };

  if (user) {
    return withUserCart(user.id, async (tx, cartId, quantities) => {
      const result = decide(quantities);
      if ("quantity" in result) await saveItem(tx, cartId, productId, result.quantity);
      return result;
    });
  }
  const quantities = await readGuestCart();
  const result = decide(quantities);
  if ("quantity" in result) await writeGuestCart(quantities.set(productId, result.quantity));
  return result;
}

export async function removeFromCart(productId: string) {
  const user = await getCurrentUser();
  if (user) {
    await db.cartItem.deleteMany({ where: { productId, cart: { userId: user.id } } });
    return;
  }
  const quantities = await readGuestCart();
  quantities.delete(productId);
  await writeGuestCart(quantities);
}

/**
 * Moves what a visitor collected before signing in to their account. A product that is
 * in both carts keeps the larger quantity. A problem here must never prevent signing in.
 */
export async function moveGuestCartTo(user: { email: string }) {
  try {
    const guest = await readGuestCart();
    if (guest.size === 0) return;
    const [{ id: userId }, products] = await Promise.all([
      db.user.findUniqueOrThrow({ where: user, select: { id: true } }),
      db.product.findMany({
        where: { id: { in: [...guest.keys()] }, isActive: true, stock: { gt: 0 } },
        select: { id: true, stock: true },
      }),
    ]);
    const limits = new Map(products.map(({ id, stock }) => [id, quantityLimit(stock)]));

    await withUserCart(userId, async (tx, cartId, quantities) => {
      for (const [productId, guestQuantity] of guest) {
        const limit = limits.get(productId);
        const current = quantities.get(productId);
        if (!limit || (current === undefined && quantities.size >= MAX_LINES)) continue;
        const quantity = Math.max(current ?? 0, Math.min(guestQuantity, limit));
        quantities.set(productId, quantity);
        await saveItem(tx, cartId, productId, quantity);
      }
    });
    await writeGuestCart(new Map());
  } catch (error) {
    console.error("The guest cart could not be moved to the account.", error);
  }
}
