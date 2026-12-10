"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { parseOptionalPrice } from "@/features/services/schemas/service.schema";
import {
  normalizeOptionalText,
  type ActionResult,
} from "@/lib/validations/action-result";
import {
  stageTransitionSchema,
  type StageTransitionFormValues,
} from "../schemas/pipeline.schema";

export async function updateContactStageAction(
  input: StageTransitionFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = stageTransitionSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    const firstError = parsed.error.issues[0]?.message ?? "validation.invalidStage";
    return { ok: false, error: firstError, fieldErrors };
  }

  const { contactId, toStage } = parsed.data;
  const serviceId = normalizeOptionalText(parsed.data.serviceId);
  const note = normalizeOptionalText(parsed.data.note);
  const dealValue = parseOptionalPrice(parsed.data.value);

  try {
    const contact = await prisma.contact.findUnique({
      where: { id: contactId },
      select: { id: true, stage: true },
    });
    if (!contact) {
      return { ok: false, error: "common.errorUnexpected" };
    }

    if (serviceId) {
      const service = await prisma.service.findUnique({
        where: { id: serviceId },
        select: { id: true },
      });
      if (!service) {
        return { ok: false, error: "common.errorUnexpected" };
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.contact.update({
        where: { id: contactId },
        data: { stage: toStage },
      });

      if (serviceId) {
        const existingEnrollment = await tx.contactService.findUnique({
          where: { contactId_serviceId: { contactId, serviceId } },
          select: { convertedAt: true },
        });

        await tx.contactService.upsert({
          where: { contactId_serviceId: { contactId, serviceId } },
          create: {
            contactId,
            serviceId,
            stage: toStage,
            value: dealValue,
            notes: note,
            convertedAt: toStage === "CLIENT" ? new Date() : null,
          },
          update: {
            stage: toStage,
            ...(dealValue !== null ? { value: dealValue } : {}),
            ...(note ? { notes: note } : {}),
            convertedAt:
              toStage === "CLIENT"
                ? (existingEnrollment?.convertedAt ?? new Date())
                : existingEnrollment?.convertedAt ?? null,
          },
        });
      }

      await tx.contactStageHistory.create({
        data: {
          contactId,
          serviceId,
          fromStage: contact.stage,
          toStage,
          note,
        },
      });
    });

    revalidatePath("/");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${contactId}`);
    revalidatePath("/services");

    return { ok: true, data: { id: contactId } };
  } catch (error) {
    console.error("updateContactStageAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function removeContactServiceAction(
  contactId: string,
  serviceId: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    await prisma.contactService.delete({
      where: { contactId_serviceId: { contactId, serviceId } },
    });

    revalidatePath("/");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${contactId}`);
    revalidatePath("/services");

    return { ok: true, data: { id: contactId } };
  } catch (error) {
    console.error("removeContactServiceAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
