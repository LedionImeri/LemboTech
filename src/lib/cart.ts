import { z } from "zod";

/** Most copies of one product in a cart. */
export const MAX_QUANTITY = 10;
/** Most different products in a cart. */
export const MAX_LINES = 20;

/** Demo delivery prices in cents. */
export const DELIVERY_FEE = 250;
export const FREE_DELIVERY_FROM = 10_000;

/** Product id → quantity, in the order they were added. */
export type Quantities = Map<string, number>;

export const productIdSchema = z.uuid();
export const quantitySchema = z.int().min(1).max(MAX_QUANTITY);

/** How many copies one customer may have in the cart. */
export const quantityLimit = (stock: number) => Math.min(Math.max(stock, 0), MAX_QUANTITY);

// Amounts are added up in whole cents, so nothing gets lost to rounding.
export const toCents = (price: string) => Math.round(Number(price) * 100);
export const fromCents = (cents: number) => (cents / 100).toFixed(2) as `${number}`;

/** Reads the cart of a visitor without an account: "id:2.id:1". Skips damaged parts. */
export function parseGuestCart(value: string | undefined): Quantities {
  const quantities: Quantities = new Map();
  for (const part of value?.split(".") ?? []) {
    const [id, amount] = part.split(":");
    const quantity = quantitySchema.safeParse(Number(amount));
    if (productIdSchema.safeParse(id).success && quantity.success) {
      quantities.set(id, quantity.data);
    }
    if (quantities.size === MAX_LINES) break;
  }
  return quantities;
}

export const serializeGuestCart = (quantities: Quantities) =>
  [...quantities].map(([id, quantity]) => `${id}:${quantity}`).join(".");

type PricedLine = { price: string; quantity: number; limit: number };

/** Products that cannot be ordered are left out. */
export function cartTotals(lines: PricedLine[]) {
  const available = lines.filter(({ limit }) => limit > 0);
  const itemCount = available.reduce((sum, { quantity }) => sum + quantity, 0);
  const subtotal = available.reduce(
    (sum, { price, quantity }) => sum + toCents(price) * quantity,
    0,
  );
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { itemCount, subtotal, delivery, total: subtotal + delivery };
}
