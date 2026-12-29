"use server";

import { refresh } from "next/cache";
import { productIdSchema } from "@/lib/cart";
import { reviewSchema } from "@/lib/validation/review";
import type { ReviewInput } from "@/lib/validation/review";
import { getCurrentUser } from "@/server/auth/session";
import { db } from "@/server/db";

export type ReviewResult = { ok: boolean; message: string };

const SIGN_IN: ReviewResult = { ok: false, message: "Hyr në llogari për të vazhduar." };
const NOT_FOUND: ReviewResult = { ok: false, message: "Ky produkt nuk u gjet." };

/** Each customer has one review per product; saving again changes it. */
export async function saveReviewAction(
  productId: string,
  input: ReviewInput,
): Promise<ReviewResult> {
  const user = await getCurrentUser();
  if (!user) return SIGN_IN;
  const id = productIdSchema.safeParse(productId);
  if (!id.success) return NOT_FOUND;
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const product = await db.product.findFirst({
    where: { id: id.data, isActive: true },
    select: { id: true },
  });
  if (!product) return NOT_FOUND;

  const data = { rating: parsed.data.rating, comment: parsed.data.comment || null };
  await db.review.upsert({
    where: { userId_productId: { userId: user.id, productId: product.id } },
    create: { ...data, userId: user.id, productId: product.id },
    update: data,
  });
  refresh();
  return { ok: true, message: "Vlerësimi u ruajt." };
}

export async function deleteReviewAction(productId: string): Promise<ReviewResult> {
  const user = await getCurrentUser();
  if (!user) return SIGN_IN;
  const id = productIdSchema.safeParse(productId);
  if (!id.success) return NOT_FOUND;

  await db.review.deleteMany({ where: { productId: id.data, userId: user.id } });
  refresh();
  return { ok: true, message: "Vlerësimi u fshi." };
}
