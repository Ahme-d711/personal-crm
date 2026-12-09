"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  normalizeOptionalText,
  type ActionResult,
} from "@/lib/validations/action-result";
import { contactSchema, type ContactFormValues } from "../schemas/contact.schema";

export async function createContactAction(
  input: ContactFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = contactSchema.safeParse(input);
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
      error: "validation.fullNameRequired",
      fieldErrors,
    };
  }

  try {
    const created = await prisma.contact.create({
      data: {
        fullName: parsed.data.fullName,
        phone: normalizeOptionalText(parsed.data.phone),
        email: normalizeOptionalText(parsed.data.email),
        company: normalizeOptionalText(parsed.data.company),
        jobTitle: normalizeOptionalText(parsed.data.jobTitle),
        notes: normalizeOptionalText(parsed.data.notes),
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/contacts");
    revalidatePath("/activities");
    revalidatePath("/tasks");

    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("createContactAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function updateContactAction(
  id: string,
  input: ContactFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = contactSchema.safeParse(input);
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
      error: "validation.fullNameRequired",
      fieldErrors,
    };
  }

  try {
    const updated = await prisma.contact.update({
      where: { id },
      data: {
        fullName: parsed.data.fullName,
        phone: normalizeOptionalText(parsed.data.phone),
        email: normalizeOptionalText(parsed.data.email),
        company: normalizeOptionalText(parsed.data.company),
        jobTitle: normalizeOptionalText(parsed.data.jobTitle),
        notes: normalizeOptionalText(parsed.data.notes),
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${id}`);
    revalidatePath("/activities");
    revalidatePath("/tasks");

    return { ok: true, data: { id: updated.id } };
  } catch (error) {
    console.error("updateContactAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function archiveContactAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    await prisma.contact.update({
      where: { id },
      data: { archivedAt: new Date() },
    });

    revalidatePath("/");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${id}`);

    return { ok: true, data: { id } };
  } catch (error) {
    console.error("archiveContactAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function restoreContactAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    await prisma.contact.update({
      where: { id },
      data: { archivedAt: null },
    });

    revalidatePath("/");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${id}`);

    return { ok: true, data: { id } };
  } catch (error) {
    console.error("restoreContactAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
