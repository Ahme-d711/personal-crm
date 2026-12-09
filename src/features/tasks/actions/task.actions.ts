"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseLocalDateInput } from "@/lib/utils/date";
import {
  normalizeOptionalText,
  type ActionResult,
} from "@/lib/validations/action-result";
import {
  resolveCompletedAt,
  taskSchema,
  type TaskFormValues,
} from "../schemas/task.schema";

export async function createTaskAction(
  input: TaskFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = taskSchema.safeParse(input);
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
      error: "validation.titleRequired",
      fieldErrors,
    };
  }

  const contactId = normalizeOptionalText(parsed.data.contactId);
  const dueDate = parseLocalDateInput(parsed.data.dueDate);
  const completedAt = resolveCompletedAt(parsed.data.status, null);

  try {
    if (contactId) {
      const contactExists = await prisma.contact.findUnique({
        where: { id: contactId },
        select: { id: true },
      });
      if (!contactExists) {
        return {
          ok: false,
          error: "validation.contactRequired",
          fieldErrors: { contactId: "validation.contactRequired" },
        };
      }
    }

    const created = await prisma.task.create({
      data: {
        title: parsed.data.title,
        description: normalizeOptionalText(parsed.data.description),
        contactId,
        status: parsed.data.status,
        priority: parsed.data.priority,
        dueDate,
        completedAt,
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/tasks");
    revalidatePath("/contacts");
    if (contactId) {
      revalidatePath(`/contacts/${contactId}`);
    }

    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("createTaskAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function updateTaskAction(
  id: string,
  input: TaskFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = taskSchema.safeParse(input);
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
      error: "validation.titleRequired",
      fieldErrors,
    };
  }

  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      select: { contactId: true, completedAt: true },
    });

    if (!existing) {
      return { ok: false, error: "common.errorUnexpected" };
    }

    const contactId = normalizeOptionalText(parsed.data.contactId);
    if (contactId) {
      const contactExists = await prisma.contact.findUnique({
        where: { id: contactId },
        select: { id: true },
      });
      if (!contactExists) {
        return {
          ok: false,
          error: "validation.contactRequired",
          fieldErrors: { contactId: "validation.contactRequired" },
        };
      }
    }

    const dueDate = parseLocalDateInput(parsed.data.dueDate);
    const completedAt = resolveCompletedAt(parsed.data.status, existing.completedAt);

    const updated = await prisma.task.update({
      where: { id },
      data: {
        title: parsed.data.title,
        description: normalizeOptionalText(parsed.data.description),
        contactId,
        status: parsed.data.status,
        priority: parsed.data.priority,
        dueDate,
        completedAt,
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/tasks");
    revalidatePath("/contacts");
    if (contactId) {
      revalidatePath(`/contacts/${contactId}`);
    }
    if (existing.contactId && existing.contactId !== contactId) {
      revalidatePath(`/contacts/${existing.contactId}`);
    }

    return { ok: true, data: { id: updated.id } };
  } catch (error) {
    console.error("updateTaskAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function toggleTaskCompletionAction(
  id: string,
  complete: boolean
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    const existing = await prisma.task.findUnique({
      where: { id },
      select: { completedAt: true },
    });
    if (!existing) {
      return { ok: false, error: "common.errorUnexpected" };
    }

    const nextStatus = complete ? "COMPLETED" : "TODO";
    const updated = await prisma.task.update({
      where: { id },
      data: {
        status: nextStatus,
        completedAt: resolveCompletedAt(nextStatus, existing.completedAt),
      },
      select: { id: true, contactId: true },
    });

    revalidatePath("/");
    revalidatePath("/tasks");
    if (updated.contactId) {
      revalidatePath(`/contacts/${updated.contactId}`);
    }

    return { ok: true, data: { id: updated.id } };
  } catch (error) {
    console.error("toggleTaskCompletionAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function deleteTaskAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    const deleted = await prisma.task.delete({
      where: { id },
      select: { id: true, contactId: true },
    });

    revalidatePath("/");
    revalidatePath("/tasks");
    revalidatePath("/contacts");
    if (deleted.contactId) {
      revalidatePath(`/contacts/${deleted.contactId}`);
    }

    return { ok: true, data: { id: deleted.id } };
  } catch (error) {
    console.error("deleteTaskAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
