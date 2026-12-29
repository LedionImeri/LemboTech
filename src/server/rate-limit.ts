import "server-only";
import { createHash } from "node:crypto";
import { db } from "./db";

type Limit = { key: string; max: number; windowMinutes: number };

// Hashed, so the table holds no emails or IP addresses.
const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

/** Counts one attempt and returns whether it is still within the limit. */
async function consume({ key, max, windowMinutes }: Limit) {
  // A single statement, so parallel attempts cannot slip past the counter.
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "rate_limits" AS r ("key", "count", "resetAt")
    VALUES (${hashKey(key)}, 1, now() + make_interval(mins => ${windowMinutes}::int))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN r."resetAt" <= now() THEN 1 ELSE r."count" + 1 END,
      "resetAt" = CASE WHEN r."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE r."resetAt" END
    RETURNING "count"`;
  return row !== undefined && row.count <= max;
}

export async function withinLimits(limits: Limit[]) {
  // Now and then, clear counters that have run out.
  if (Math.random() < 0.02) {
    await db.rateLimit.deleteMany({ where: { resetAt: { lt: new Date() } } });
  }
  const results = await Promise.all(limits.map(consume));
  return results.every(Boolean);
}

export async function clearLimit(key: string) {
  await db.rateLimit.deleteMany({ where: { key: hashKey(key) } });
}

/** The visitor's address. Vercel sets this header itself, so it cannot be faked there. */
export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}
