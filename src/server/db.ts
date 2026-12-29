import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getServerEnv } from "@/lib/env";

function createClient() {
  // The pooled Neon address: many short-lived server instances share it.
  const adapter = new PrismaPg({ connectionString: getServerEnv().DATABASE_URL });
  return new PrismaClient({ adapter });
}

const globalForDb = globalThis as unknown as {
  db?: ReturnType<typeof createClient>;
};

export const db = globalForDb.db ?? createClient();

// Hot reload re-runs this module; reusing the client avoids leaking connections.
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
