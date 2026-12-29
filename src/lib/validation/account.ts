import { z } from "zod";
import { newPasswordSchema } from "./auth";
import { checkoutSchema } from "./checkout";

export const MAX_ADDRESSES = 10;

const { firstName, lastName, phone, city, street, postalCode } = checkoutSchema.shape;

export const profileSchema = z.object({
  firstName,
  lastName,
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || phone.safeParse(value).success, {
      error: "Shkruaj një numër të vlefshëm, p.sh. 044 123 456.",
    }),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const addressSchema = z.object({
  firstName,
  lastName,
  phone,
  city,
  street,
  postalCode,
  isDefault: z.boolean(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const passwordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Shkruaj fjalëkalimin e tanishëm.")
      .max(128, "Lejohen më së shumti 128 karaktere."),
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, "Përsërite fjalëkalimin e ri."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Fjalëkalimet nuk përputhen.",
  });
export type PasswordInput = z.infer<typeof passwordSchema>;
