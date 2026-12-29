import { z } from "zod";
import { textBlock, textLine } from "./text";

export const MAX_IMAGES = 6;
/** Uploads above this size are refused. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

const toDecimal = (value: string) =>
  value && Number(value.replace(",", ".")).toFixed(2);

const price = z
  .string()
  .trim()
  .regex(/^(\d{1,7}([.,]\d{1,2})?)?$/, "Shkruaj një çmim, p.sh. 1299,90.")
  .transform(toDecimal);

/** Photos from this site only: the demo photos and uploaded ones. */
export const imagePath = z
  .string()
  .regex(/^(\/produktet-foto\/[a-z0-9-]+\.webp|\/foto\/[0-9a-f-]{36})$/, "Foto e pavlefshme.");

export const productSchema = z
  .object({
    name: textLine(200).min(2, "Shkruaj emrin e produktit."),
    brand: textLine(80).min(1, "Shkruaj markën."),
    categoryId: z.uuid("Zgjidh kategorinë."),
    description: textBlock(5000).min(10, "Përshkrimi duhet të ketë së paku 10 karaktere."),
    price: price.refine((value) => Number(value) > 0, "Çmimi duhet të jetë mbi 0."),
    oldPrice: price,
    stock: z.string().trim().regex(/^\d{1,6}$/, "Shkruaj një numër të plotë, p.sh. 12."),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    images: z.array(imagePath).max(MAX_IMAGES, `Lejohen deri në ${MAX_IMAGES} foto.`),
    specifications: z
      .array(
        z.object({
          label: textLine(80).min(1, "Shkruaj emrin."),
          value: textLine(300).min(1, "Shkruaj vlerën."),
        }),
      )
      .max(30, "Lejohen deri në 30 specifikime."),
  })
  .refine(({ price, oldPrice }) => !oldPrice || Number(oldPrice) > Number(price), {
    path: ["oldPrice"],
    message: "Çmimi i vjetër duhet të jetë më i lartë se çmimi.",
  });

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  name: textLine(80)
    .min(2, "Shkruaj emrin e kategorisë.")
    .regex(/[\p{L}\d]/u, "Emri duhet të ketë shkronja."),
  sortOrder: z.string().trim().regex(/^\d{1,4}$/, "Shkruaj një numër, p.sh. 3."),
});

export type CategoryInput = z.infer<typeof categorySchema>;
