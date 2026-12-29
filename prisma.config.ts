import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads `.env` by itself. On Vercel the file does not exist.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Migrations need Neon's direct connection. `prisma generate` needs none, so a
  // missing value must not fail here.
  datasource: { url: process.env.DIRECT_URL ?? "" },
});
