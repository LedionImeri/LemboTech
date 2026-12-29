import { z } from "zod";
import { cities } from "@/config/cities";
import { emailSchema } from "./auth";
import { personName, textBlock, textLine } from "./text";

/** Optional fields are empty strings when not filled in. */
export const checkoutSchema = z.object({
  firstName: personName("emrin"),
  lastName: personName("mbiemrin"),
  email: emailSchema,
  phone: textLine(30)
    .min(1, "Shkruaj numrin e telefonit.")
    .regex(/^\+?(?:[ ()/-]*\d){6,15}$/, "Shkruaj një numër të vlefshëm, p.sh. 044 123 456."),
  city: z.string().refine((city) => cities.includes(city), "Zgjidh qytetin."),
  street: textLine(200).min(3, "Shkruaj rrugën dhe numrin."),
  postalCode: z
    .string()
    .trim()
    .regex(/^(\d{5})?$/, "Kodi postar ka 5 shifra, p.sh. 10000."),
  notes: textBlock(500),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

/** Sent along with the form, never shown to the customer. */
export const checkoutMetaSchema = z.object({
  /** New for every visit to the page, so that a repeated submit cannot order twice. */
  idempotencyKey: z.uuid(),
  /** The total in cents that the customer agreed to. Only compared, never stored. */
  expectedTotal: z.int().min(0),
});

export type CheckoutMeta = z.infer<typeof checkoutMetaSchema>;
