"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import {
  normalizeOptionalText,
  type ActionResult,
} from "@/lib/validations/action-result";
import {
  parseOptionalPrice,
  serviceSchema,
  type ServiceFormValues,
} from "../schemas/service.schema";

export async function createServiceAction(
  input: ServiceFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "validation.serviceNameRequired", fieldErrors };
  }

  try {
    const duplicate = await prisma.service.findFirst({
      where: { name: { equals: parsed.data.name, mode: "insensitive" } },
      select: { id: true },
    });
    if (duplicate) {
      return {
        ok: false,
        error: "validation.serviceNameDuplicate",
        fieldErrors: { name: "validation.serviceNameDuplicate" },
      };
    }

    const created = await prisma.service.create({
      data: {
        name: parsed.data.name,
        description: normalizeOptionalText(parsed.data.description),
        defaultPrice: parseOptionalPrice(parsed.data.defaultPrice),
        isActive: parsed.data.isActive,
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");

    return { ok: true, data: { id: created.id } };
  } catch (error) {
    console.error("createServiceAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function updateServiceAction(
  id: string,
  input: ServiceFormValues
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, error: "validation.serviceNameRequired", fieldErrors };
  }

  try {
    const duplicate = await prisma.service.findFirst({
      where: {
        id: { not: id },
        name: { equals: parsed.data.name, mode: "insensitive" },
      },
      select: { id: true },
    });
    if (duplicate) {
      return {
        ok: false,
        error: "validation.serviceNameDuplicate",
        fieldErrors: { name: "validation.serviceNameDuplicate" },
      };
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: normalizeOptionalText(parsed.data.description),
        defaultPrice: parseOptionalPrice(parsed.data.defaultPrice),
        isActive: parsed.data.isActive,
      },
      select: { id: true },
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");

    return { ok: true, data: { id: updated.id } };
  } catch (error) {
    console.error("updateServiceAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function toggleServiceActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    await prisma.service.update({
      where: { id },
      data: { isActive },
    });

    revalidatePath("/services");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");

    return { ok: true, data: { id } };
  } catch (error) {
    console.error("toggleServiceActiveAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}

export async function deleteServiceAction(
  id: string
): Promise<ActionResult<{ id: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "auth.unauthorized" };

  try {
    await prisma.service.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/pipeline");
    revalidatePath("/contacts");

    return { ok: true, data: { id } };
  } catch (error) {
    console.error("deleteServiceAction error:", error);
    return { ok: false, error: "common.errorUnexpected" };
  }
}
