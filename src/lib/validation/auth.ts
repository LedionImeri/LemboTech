import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Shkruaj email-in.")
  .max(254, "Email-i është shumë i gjatë.")
  .pipe(z.email("Shkruaj një email të vlefshëm, p.sh. emri@shembull.com."));

const personName = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `Shkruaj ${label}.`)
    .max(80, "Lejohen më së shumti 80 karaktere.");

// The upper limit stops very long inputs from being used to overload hashing.
export const newPasswordSchema = z
  .string()
  .min(8, "Fjalëkalimi duhet të ketë së paku 8 karaktere.")
  .max(128, "Lejohen më së shumti 128 karaktere.");

export const loginSchema = z.object({
  email,
  password: z
    .string()
    .min(1, "Shkruaj fjalëkalimin.")
    .max(128, "Lejohen më së shumti 128 karaktere."),
});

export const registerSchema = z
  .object({
    firstName: personName("emrin"),
    lastName: personName("mbiemrin"),
    email,
    password: newPasswordSchema,
    confirmPassword: z.string().min(1, "Përsërite fjalëkalimin."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Fjalëkalimet nuk përputhen.",
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
