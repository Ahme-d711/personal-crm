"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { ensureDefaultUser } from "@/lib/auth/bootstrap";
import { verifyPassword } from "@/lib/auth/password";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/validations/action-result";
import { loginSchema, type LoginFormValues } from "../schemas/login.schema";

export async function loginAction(
  input: LoginFormValues
): Promise<ActionResult<{ email: string }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return {
      ok: false,
      error: "auth.invalidCredentials",
      fieldErrors,
    };
  }

  try {
    await ensureDefaultUser();

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
      },
    });

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return {
        ok: false,
        error: "auth.invalidCredentials",
      };
    }

    await setSessionCookie({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    return { ok: true, data: { email: user.email } };
  } catch (error) {
    console.error("loginAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}
