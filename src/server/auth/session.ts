import "server-only";
import { io } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { loginPath } from "@/lib/return-path";
import { db } from "@/server/db";
import { auth } from "./auth";
import { CREDENTIALS } from "./credentials";

const sessionSchema = z.object({ userId: z.uuid(), signedInAt: z.number() });

/**
 * The signed-in user, or null. Always checked against the database, so a changed
 * role, a deactivated account or a new password takes effect immediately.
 */
export const getCurrentUser = cache(async () => {
  // Never prepare signed-in content ahead of a request. Auth.js also generates random
  // values, which Next.js does not allow while prerendering.
  await io();
  const session = sessionSchema.safeParse(await auth());
  if (!session.success) return null;
  const { userId, signedInAt } = session.data;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      accounts: {
        where: { provider: CREDENTIALS },
        select: { updatedAt: true },
      },
    },
  });
  if (!user?.isActive) return null;

  const { accounts, ...currentUser } = user;
  // An account changes only when its password does; older sessions then end.
  const passwordChangedAt = accounts[0]?.updatedAt.getTime();
  if (passwordChangedAt === undefined || passwordChangedAt > signedInAt) return null;

  return currentUser;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** For customer pages and actions. Sends visitors to the login page. */
export async function requireUser(returnTo: string) {
  return (await getCurrentUser()) ?? redirect(loginPath(returnTo));
}

/**
 * For every admin page and action. Layouts do not re-run on navigation, so each page
 * must call this itself. Customers see the not-found page.
 */
export async function requireAdmin(returnTo = "/admin") {
  const user = await requireUser(returnTo);
  if (user.role !== "ADMIN") notFound();
  return user;
}
