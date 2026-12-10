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
      error: parsed.error.issues[0]?.message ?? "validation.fullNameRequired",
      fieldErrors,
    };
  }

  try {
    const service = await prisma.service.findUnique({
      where: { id: parsed.data.serviceId },
      select: { id: true, defaultPrice: true },
    });

    if (!service) {
      return {
        ok: false,
        error: "validation.serviceRequired",
        fieldErrors: { serviceId: "validation.serviceRequired" },
      };
    }

    const created = await prisma.$transaction(async (tx) => {
      const contact = await tx.contact.create({
        data: {
          fullName: parsed.data.fullName,
          company: parsed.data.company,
          phone: normalizeOptionalText(parsed.data.phone),
          email: normalizeOptionalText(parsed.data.email),
          jobTitle: normalizeOptionalText(parsed.data.jobTitle),
          notes: normalizeOptionalText(parsed.data.notes),
          stage: "LEAD",
        },
        select: { id: true },
      });

      await tx.contactService.create({
        data: {
          contactId: contact.id,
          serviceId: service.id,
          stage: "LEAD",
          value: service.defaultPrice,
        },
      });

      await tx.contactStageHistory.create({
        data: {
          contactId: contact.id,
          serviceId: service.id,
          fromStage: null,
          toStage: "LEAD",
        },
      });

      return contact;
    });

    revalidatePath("/");
    revalidatePath("/pipeline");
    revalidatePath("/services");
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
      error: parsed.error.issues[0]?.message ?? "validation.fullNameRequired",
      fieldErrors,
    };
  }

  try {
    const [existing, service] = await Promise.all([
      prisma.contact.findUnique({ where: { id }, select: { id: true, stage: true } }),
      prisma.service.findUnique({
        where: { id: parsed.data.serviceId },
        select: { id: true, defaultPrice: true },
      }),
    ]);

    if (!existing) {
      return { ok: false, error: "common.errorUnexpected" };
    }

    if (!service) {
      return {
        ok: false,
        error: "validation.serviceRequired",
        fieldErrors: { serviceId: "validation.serviceRequired" },
      };
    }

    const updated = await prisma.$transaction(async (tx) => {
      const contact = await tx.contact.update({
        where: { id },
        data: {
          fullName: parsed.data.fullName,
          company: parsed.data.company,
          phone: normalizeOptionalText(parsed.data.phone),
          email: normalizeOptionalText(parsed.data.email),
          jobTitle: normalizeOptionalText(parsed.data.jobTitle),
          notes: normalizeOptionalText(parsed.data.notes),
        },
        select: { id: true },
      });

      await tx.contactService.upsert({
        where: {
          contactId_serviceId: {
            contactId: id,
            serviceId: service.id,
          },
        },
        create: {
          contactId: id,
          serviceId: service.id,
          stage: existing.stage,
          value: service.defaultPrice,
          convertedAt: existing.stage === "CLIENT" ? new Date() : null,
        },
        update: {},
      });

      return contact;
    });

    revalidatePath("/");
    revalidatePath("/pipeline");
    revalidatePath("/services");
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
    revalidatePath("/pipeline");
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
    revalidatePath("/pipeline");
    revalidatePath("/contacts");
    revalidatePath(`/contacts/${id}`);

    return { ok: true, data: { id } };
  } catch (error) {
    console.error("restoreContactAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
