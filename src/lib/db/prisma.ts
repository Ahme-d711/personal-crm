import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pgPool: Pool | undefined;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL to your Prisma Postgres pooled connection string."
    );
  }
  if (url.startsWith("file:")) {
    throw new Error(
      "DATABASE_URL is set to a legacy SQLite file path. Update DATABASE_URL to your PostgreSQL connection string."
    );
  }
  try {
    const parsed = new URL(url);
    if (
      parsed.searchParams.get("sslmode") === "require" &&
      !parsed.searchParams.has("uselibpqcompat")
    ) {
      parsed.searchParams.set("sslmode", "verify-full");
      return parsed.toString();
    }
  } catch {
    // Keep original URL if non-standard format
  }
  return url;
}

function getOrCreatePrismaClient(): PrismaClient {
  if (globalForPrisma.prisma) {
    return globalForPrisma.prisma;
  }

  const connectionString = getConnectionString();
  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
    });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  // Cache on globalThis to reuse across warm serverless invocations and dev HMR
  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = client;

  return client;
}

/**
 * Lazily initialized Prisma Client singleton so static Next.js builds and unit
 * tests can import server modules without requiring an active database connection.
 */
export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getOrCreatePrismaClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
