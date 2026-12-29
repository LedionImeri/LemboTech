import "server-only";
import { CredentialsSignin } from "next-auth";
import { loginSchema } from "@/lib/validation/auth";
import { db } from "@/server/db";
import { clearLimit, clientIp, withinLimits } from "@/server/rate-limit";
import { verifyPassword } from "./password";

export const CREDENTIALS = "credentials";

export type LoginFailure = "invalid" | "disabled" | "rate_limited";

export class LoginError extends CredentialsSignin {
  constructor(public readonly reason: LoginFailure) {
    super();
    this.code = reason;
  }
}

/** Checks an email and password. Returns the user's id or throws a LoginError. */
export async function authenticate(input: unknown, headers: Headers) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) throw new LoginError("invalid");
  const { email, password } = parsed.data;

  const ip = clientIp(headers);
  const visitorKey = `login:${email}:${ip}`;
  const allowed = await withinLimits([
    { key: visitorKey, max: 8, windowMinutes: 15 },
    { key: `login:${email}`, max: 40, windowMinutes: 15 },
    // High, because a whole classroom shares one address.
    { key: `login:${ip}`, max: 200, windowMinutes: 15 },
  ]);
  if (!allowed) throw new LoginError("rate_limited");

  const account = await db.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: CREDENTIALS,
        providerAccountId: email,
      },
    },
    select: { passwordHash: true, user: { select: { id: true, isActive: true } } },
  });

  const correct = await verifyPassword(account?.passwordHash, password);
  if (!account || !correct) throw new LoginError("invalid");
  // Told only to someone who knows the password.
  if (!account.user.isActive) throw new LoginError("disabled");

  await clearLimit(visitorKey);
  return account.user.id;
}
