import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "./password";

export const DEFAULT_ADMIN_EMAIL = "admin@personal-crm.local";
export const DEFAULT_ADMIN_PASSWORD = "Admin@12345";
export const DEFAULT_ADMIN_NAME = "Admin";

let bootstrapPromise: Promise<void> | null = null;

async function createInitialUserIfEmpty(): Promise<void> {
  const userCount = await prisma.user.count();
  if (userCount > 0) return;

  const email = (process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL).toLowerCase();
  const password = process.env.ADMIN_PASSWORD?.trim() || DEFAULT_ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || DEFAULT_ADMIN_NAME;

  try {
    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: hashPassword(password),
      },
    });
  } catch {
    // Ignore unique-constraint race if another request created the user concurrently
  }
}

/**
 * Ensures the single default admin account exists on first run.
 * Idempotent and safe against concurrent invocations.
 */
export async function ensureDefaultUser(): Promise<void> {
  if (!bootstrapPromise) {
    bootstrapPromise = createInitialUserIfEmpty().finally(() => {
      bootstrapPromise = null;
    });
  }
  return bootstrapPromise;
}
