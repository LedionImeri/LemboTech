"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_ADDRESSES, addressSchema, passwordSchema, profileSchema } from "@/lib/validation/account";
import type { AddressInput, PasswordInput, ProfileInput } from "@/lib/validation/account";
import type { ActionResult, FormResult } from "@/lib/validation/text";
import { signIn } from "@/server/auth/auth";
import { CREDENTIALS, LoginError } from "@/server/auth/credentials";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { requireUser } from "@/server/auth/session";
import { db } from "@/server/db";
import { withinLimits } from "@/server/rate-limit";
import { deleteAddress, saveAddress } from "./addresses";
import { markAllRead } from "./notifications";

// Whose data changes always comes from the session, never from the request.

export async function updateProfileAction(input: ProfileInput): Promise<FormResult<ProfileInput>> {
  const user = await requireUser("/llogaria/te-dhenat");
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { phone, ...name } = parsed.data;
  await db.user.update({
    where: { id: user.id },
    data: { ...name, phone: phone || null },
    select: { id: true },
  });
  refresh();
  return { success: "Të dhënat u ruajtën." };
}

export async function saveAddressAction(
  id: string | null,
  input: AddressInput,
): Promise<FormResult<AddressInput>> {
  const user = await requireUser("/llogaria/adresat");
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (id !== null && !z.uuid().safeParse(id).success) {
    return { message: "Kjo adresë nuk ekziston më." };
  }

  const result = await saveAddress(user.id, id, parsed.data);
  refresh();
  switch (result) {
    case "saved":
      return { success: "Adresa u ruajt." };
    case "missing":
      return { message: "Kjo adresë nuk ekziston më." };
    case "full":
      return { message: `Mund të ruash deri në ${MAX_ADDRESSES} adresa.` };
  }
}

export async function deleteAddressAction(id: string): Promise<ActionResult> {
  const user = await requireUser("/llogaria/adresat");
  if (z.uuid().safeParse(id).success) await deleteAddress(user.id, id);
  refresh();
  return { ok: true, message: "Adresa u fshi." };
}

export async function markNotificationsReadAction(): Promise<ActionResult> {
  const user = await requireUser("/llogaria");
  await markAllRead(user.id);
  refresh();
  return { ok: true, message: "Njoftimet u shënuan si të lexuara." };
}

/** Ends every other session of this account; this one continues with the new password. */
export async function changePasswordAction(
  input: PasswordInput,
): Promise<FormResult<PasswordInput>> {
  const user = await requireUser("/llogaria/fjalekalimi");
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const { currentPassword, password } = parsed.data;

  // Otherwise an open session could be used to guess the password.
  if (!(await withinLimits([{ key: `password:${user.id}`, max: 5, windowMinutes: 15 }]))) {
    return { message: "Shumë përpjekje. Provo përsëri pas 15 minutash." };
  }
  const where = { userId_provider: { userId: user.id, provider: CREDENTIALS } };
  const account = await db.account.findUnique({ where, select: { passwordHash: true } });
  if (!(await verifyPassword(account?.passwordHash, currentPassword))) {
    return { fieldErrors: { currentPassword: ["Fjalëkalimi i tanishëm nuk është i saktë."] } };
  }

  await db.account.update({
    where,
    data: { passwordHash: await hashPassword(password) },
    select: { id: true },
  });
  try {
    await signIn(CREDENTIALS, { email: user.email, password, redirect: false });
  } catch (error) {
    // The password has changed all the same; the customer can sign in with it.
    if (error instanceof LoginError) redirect("/hyr");
    throw error;
  }
  // The new session loads the page afresh, so the page itself shows the confirmation.
  redirect("/llogaria/fjalekalimi?ndryshuar=1");
}
