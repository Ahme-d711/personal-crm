import { prisma } from "@/lib/db/prisma";
import type { ServiceItem, ServiceOption } from "../types/service.types";

export async function getServices(): Promise<ServiceItem[]> {
  const rows = await prisma.service.findMany({
    include: {
      contactServices: {
        select: {
          stage: true,
        },
      },
    },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    defaultPrice: row.defaultPrice,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    totalContacts: row.contactServices.length,
    activeClients: row.contactServices.filter((cs) => cs.stage === "CLIENT").length,
  }));
}

export async function getActiveServiceOptions(): Promise<ServiceOption[]> {
  return prisma.service.findMany({
    where: { isActive: true },
    select: {
      id: true,
      name: true,
      defaultPrice: true,
      isActive: true,
    },
    orderBy: { name: "asc" },
  });
}
