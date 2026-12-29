"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkoutMetaSchema, checkoutSchema } from "@/lib/validation/checkout";
import type { CheckoutInput, CheckoutMeta } from "@/lib/validation/checkout";
import type { FormResult } from "@/lib/validation/text";
import { requireUser } from "@/server/auth/session";
import { CATALOG_TAG } from "@/server/catalog/queries";
import { withinLimits } from "@/server/rate-limit";
import { placeOrder } from "./place-order";

export async function placeOrderAction(
  input: CheckoutInput,
  meta: CheckoutMeta,
): Promise<FormResult<CheckoutInput>> {
  const user = await requireUser("/checkout");
  const contact = checkoutSchema.safeParse(input);
  if (!contact.success) return { fieldErrors: contact.error.flatten().fieldErrors };
  const checkedMeta = checkoutMetaSchema.safeParse(meta);
  if (!checkedMeta.success) return { message: "Kërkesa nuk është e vlefshme. Rifresko faqen." };

  const allowed = await withinLimits([{ key: `order:${user.id}`, max: 30, windowMinutes: 60 }]);
  if (!allowed) return { message: "Shumë porosi njëra pas tjetrës. Provo përsëri më vonë." };

  const result = await placeOrder(user.id, contact.data, checkedMeta.data);
  switch (result.status) {
    case "placed":
      // The stock shown on cached pages is no longer right.
      updateTag(CATALOG_TAG);
      redirect(`/checkout/konfirmimi/${result.orderNumber}`);
    case "empty":
    case "unavailable":
      // The cart shows what has to be changed.
      redirect("/shporta");
    case "changed":
      refresh();
      return { message: "Shporta ose çmimet kanë ndryshuar. Shiko totalin e ri dhe konfirmo përsëri." };
  }
}
