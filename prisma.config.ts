import "dotenv/config";
import { defineConfig } from "prisma/config";

// Non-secret placeholder used ONLY so offline CLI commands (like `prisma generate`
// or `prisma migrate diff --from-empty`) can evaluate prisma.config.ts without
// requiring live database credentials. Migration npm scripts run an explicit
// preflight check (`scripts/require-env.mjs DIRECT_URL`) before invoking Prisma.
const OFFLINE_PLACEHOLDER_URL =
  "postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=disable";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url:
      process.env.DIRECT_URL?.trim() ||
      process.env.DATABASE_URL?.trim() ||
      OFFLINE_PLACEHOLDER_URL,
  },
});
