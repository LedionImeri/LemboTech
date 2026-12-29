import "server-only";
import { z } from "zod";

const postgresUrl = z
  .string()
  .regex(/^postgres(ql)?:\/\/\S+$/, "must be a postgresql:// connection string");

const serverEnvSchema = z.object({
  DATABASE_URL: postgresUrl,
  // Only migrations use the direct connection, so the running app can do without.
  DIRECT_URL: postgresUrl.optional(),
  AUTH_SECRET: z.string().min(32, "must be at least 32 characters"),
  // Auth.js detects the address by itself on Vercel.
  AUTH_URL: z.url({ protocol: /^https?$/ }).optional(),
  ADMIN_EMAIL: z.email().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Validates variables. Errors name the variable but never include its value. */
export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  // A blank line in `.env` means "not set".
  const present = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value?.trim()),
  );
  const result = serverEnvSchema.safeParse(present);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = String(issue.path[0]);
    return `  - ${name}: ${name in present ? issue.message : "is missing"}`;
  });
  throw new Error(
    `Invalid environment variables (see .env.example):\n${problems.join("\n")}`,
  );
}

let cached: ServerEnv | undefined;

/** Read on first use, so pages that need no configuration still build and run. */
export function getServerEnv() {
  return (cached ??= parseServerEnv(process.env));
}
