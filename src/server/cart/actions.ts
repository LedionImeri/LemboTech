"use server";

import { refresh } from "next/cache";
import { MAX_LINES, productIdSchema, quantitySchema } from "@/lib/cart";
import { changeQuantity, removeFromCart } from "./cart";
import type { CartChange } from "./cart";

/** `message` explains what went differently than asked. */
export type CartActionResult = { ok: boolean; message?: string };

const INVALID: CartActionResult = { ok: false, message: "Kërkesa nuk është e vlefshme." };

function toResult(change: CartChange): CartActionResult {
  switch (change.status) {
    case "saved":
      return { ok: true };
    case "limited":
      return {
        ok: true,
        message: `Sasia më e madhe e mundshme është ${change.quantity}. Kaq ka tani në shportë.`,
      };
    case "full":
      return { ok: false, message: `Shporta mban deri në ${MAX_LINES} produkte të ndryshme.` };
    case "unavailable":
      return { ok: false, message: "Ky produkt nuk ka më stok." };
  }
}

export async function addToCartAction(
  productId: string,
  quantity: number,
): Promise<CartActionResult> {
  const id = productIdSchema.safeParse(productId);
  const amount = quantitySchema.safeParse(quantity);
  if (!id.success || !amount.success) return INVALID;

  const change = await changeQuantity(id.data, (current) => current + amount.data);
  refresh();
  return toResult(change);
}

export async function setQuantityAction(
  productId: string,
  quantity: number,
): Promise<CartActionResult> {
  const id = productIdSchema.safeParse(productId);
  const amount = quantitySchema.safeParse(quantity);
  if (!id.success || !amount.success) return INVALID;

  const change = await changeQuantity(id.data, () => amount.data);
  refresh();
  return toResult(change);
}

export async function removeFromCartAction(productId: string): Promise<CartActionResult> {
  const id = productIdSchema.safeParse(productId);
  if (!id.success) return INVALID;

  await removeFromCart(id.data);
  refresh();
  return { ok: true };
}
