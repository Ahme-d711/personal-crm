"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseLocalDateInput } from "@/lib/utils/date";
import {
  normalizeOptionalText,
  type ActionResult,
} from "@/lib/validations/action-result";
import { activitySchema, type ActivityFormValues } from "../schemas/activity.schema";

export async function createActivityAction(
  input: ActivityFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = activitySchema.safeParse(input);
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
    const contact = await prisma.contact.findUnique({
      where: { id: parsed.data.contactId },
      select: { id: true },
    });

    if (!contact) {
      return {
        ok: false,
        error: "validation.contactRequired",
        fieldErrors: { contactId: "validation.contactRequired" },
      };
    }

    const nextStep = normalizeOptionalText(parsed.data.nextStep);
    const nextStepDate = parseLocalDateInput(parsed.data.nextStepDate);

    const created = await prisma.$transaction(async (tx) => {
      const activity = await tx.activity.create({
        data: {
          contactId: parsed.data.contactId,
          type: parsed.data.type,
          title: parsed.data.title,
          description: normalizeOptionalText(parsed.data.description),
          outcome: normalizeOptionalText(parsed.data.outcome),
          nextStep,
          nextStepDate,
          occurredAt: new Date(parsed.data.occurredAt),
        },
        select: { id: true },
      });

      if (parsed.data.createFollowUpTask && nextStep) {
        await tx.task.create({
          data: {
            contactId: parsed.data.contactId,
            title: nextStep.slice(0, 160),
            description: normalizeOptionalText(parsed.data.outcome),
            status: "TODO",
            priority: "MEDIUM",
            dueDate: nextStepDate,
          },
        });
      }

      return activity;
    });

    revalidatePath("/");
    revalidatePath("/activities");
    revalidatePath("/tasks");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${parsed.data.contactId}`);

    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("createActivityAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function updateActivityAction(
  id: string,
  input: ActivityFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = activitySchema.safeParse(input);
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
    const [existing, targetContact] = await Promise.all([
      prisma.activity.findUnique({
        where: { id },
        select: { contactId: true },
      }),
      prisma.contact.findUnique({
        where: { id: parsed.data.contactId },
        select: { id: true },
      }),
    ]);

    if (!existing) {
      return { ok: false, error: "common.errorUnexpected" };
    }

    if (!targetContact) {
      return {
        ok: false,
        error: "validation.contactRequired",
        fieldErrors: { contactId: "validation.contactRequired" },
      };
    }

    const updated = await prisma.activity.update({
      where: { id },
      data: {
        contactId: parsed.data.contactId,
        type: parsed.data.type,
        title: parsed.data.title,
        description: normalizeOptionalText(parsed.data.description),
        outcome: normalizeOptionalText(parsed.data.outcome),
        nextStep: normalizeOptionalText(parsed.data.nextStep),
        nextStepDate: parseLocalDateInput(parsed.data.nextStepDate),
        occurredAt: new Date(parsed.data.occurredAt),
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/activities");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${parsed.data.contactId}`);
    if (existing.contactId !== parsed.data.contactId) {
      revalidatePath(`/contacts/${existing.contactId}`);
    }

    return { ok: true, data: { id: updated.id } };
  } catch (error) {
    console.error("updateActivityAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function deleteActivityAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    const deleted = await prisma.activity.delete({
      where: { id },
      select: { id: true, contactId: true },
    });

    revalidatePath("/");
    revalidatePath("/activities");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${deleted.contactId}`);

    return { ok: true, data: { id: deleted.id } };
  } catch (error) {
    console.error("deleteActivityAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
