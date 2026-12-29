"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { safeReturnPath } from "@/lib/return-path";
import { loginSchema, registerSchema } from "@/lib/validation/auth";
import type { LoginInput, RegisterInput } from "@/lib/validation/auth";
import type { FormResult } from "@/lib/validation/text";
import { moveGuestCartTo } from "@/server/cart/cart";
import { db } from "@/server/db";
import { clientIp, withinLimits } from "@/server/rate-limit";
import { signIn, signOut } from "./auth";
import { CREDENTIALS, LoginError } from "./credentials";
import type { LoginFailure } from "./credentials";
import { hashPassword } from "./password";

const loginMessages: Record<LoginFailure, string> = {
  invalid: "Email-i ose fjalëkalimi nuk është i saktë.",
  disabled: "Kjo llogari është çaktivizuar.",
  rate_limited: "Shumë përpjekje. Provo përsëri pas 15 minutash.",
};

const EMAIL_TAKEN = "Ky email është i regjistruar. Provo të hysh.";

export async function loginAction(
  input: LoginInput,
  returnTo: string,
): Promise<FormResult<LoginInput>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await signIn(CREDENTIALS, { ...parsed.data, redirect: false });
  } catch (error) {
    if (error instanceof LoginError) return { message: loginMessages[error.reason] };
    throw error;
  }
  await moveGuestCartTo({ email: parsed.data.email });
  redirect(safeReturnPath(returnTo));
}

export async function registerAction(
  input: RegisterInput,
  returnTo: string,
): Promise<FormResult<RegisterInput>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { firstName, lastName, email, password } = parsed.data;

  const allowed = await withinLimits([
    // High, because a whole classroom shares one address.
    { key: `register:${clientIp(await headers())}`, max: 100, windowMinutes: 60 },
  ]);
  if (!allowed) {
    return { message: "Shumë regjistrime nga ky rrjet. Provo përsëri më vonë." };
  }

  try {
    await db.user.create({
      // The role is never taken from the form; the database default is CUSTOMER.
      data: {
        firstName,
        lastName,
        email,
        accounts: {
          create: {
            provider: CREDENTIALS,
            providerAccountId: email,
            passwordHash: await hashPassword(password),
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { fieldErrors: { email: [EMAIL_TAKEN] } };
    }
    throw error;
  }

  await signIn(CREDENTIALS, { email, password, redirect: false });
  await moveGuestCartTo({ email });
  redirect(safeReturnPath(returnTo));
}

export async function logoutAction() {
  await signOut({ redirect: false });
  redirect("/");
}
