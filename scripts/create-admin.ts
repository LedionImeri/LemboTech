/**
 * Creates the administrator from ADMIN_EMAIL, or resets that account's password.
 * Run with: npm run admin:create
 *
 * If a customer already registered with this email, the account becomes an
 * administrator with the new password and all of its open sessions end.
 */
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { getServerEnv } from "@/lib/env";
import { newPasswordSchema } from "@/lib/validation/auth";
import { hashPassword } from "@/server/auth/password";
import { db } from "@/server/db";

/** Asks without showing the typed characters. */
async function askHidden(question: string) {
  process.stdout.write(question);
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
  prompt.on("SIGINT", () => process.exit(130));
  const answer = await prompt.question("");
  prompt.close();
  process.stdout.write("\n");
  return answer;
}

async function main() {
  const email = getServerEnv().ADMIN_EMAIL?.toLowerCase();
  if (!email) throw new Error("Set ADMIN_EMAIL in .env first.");
  if (!process.stdin.isTTY) {
    throw new Error("Run this in a terminal, so the password can be typed in.");
  }

  console.log(`Administrator: ${email}`);
  const password = await askHidden("Password (8 characters or more, not shown): ");
  if (!newPasswordSchema.safeParse(password).success) {
    throw new Error("The password must have 8 to 128 characters.");
  }
  if (password !== (await askHidden("Repeat the password: "))) {
    throw new Error("The passwords do not match.");
  }

  const passwordHash = await hashPassword(password);
  const account = { provider: "credentials", providerAccountId: email };
  await db.user.upsert({
    where: { email },
    create: {
      email,
      firstName: "Administrator",
      lastName: "LemboTech",
      role: "ADMIN",
      accounts: { create: { ...account, passwordHash } },
    },
    update: {
      role: "ADMIN",
      isActive: true,
      accounts: {
        upsert: {
          where: { provider_providerAccountId: account },
          create: { ...account, passwordHash },
          update: { passwordHash },
        },
      },
    },
  });
  console.log("Done. Sign in at /hyr.");
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
