import { prisma } from "@/lib/db/prisma";
import type { ContactStage } from "@/generated/prisma/client";

export interface PipelineContactCard {
  id: string;
  fullName: string;
  company: string | null;
  jobTitle: string | null;
  phone: string | null;
  stage: ContactStage;
  services: {
    id: string;
    serviceId: string;
    serviceName: string;
    stage: ContactStage;
    value: number | null;
    convertedAt: string | null;
  }[];
  _count: {
    activities: number;
    tasks: number;
  };
}

export async function getPipelineContacts(
  serviceId?: string
): Promise<PipelineContactCard[]> {
  const rows = await prisma.contact.findMany({
    where: {
      archivedAt: null,
      ...(serviceId
        ? {
            services: {
              some: { serviceId },
            },
          }
        : {}),
    },
    include: {
      services: {
        include: {
          service: {
            select: { id: true, name: true },
          },
        },
        orderBy: { updatedAt: "desc" },
      },
      _count: {
        select: {
          activities: true,
          tasks: true,
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return rows.map((row) => ({
    id: row.id,
    fullName: row.fullName,
    company: row.company,
    jobTitle: row.jobTitle,
    phone: row.phone,
    stage: row.stage,
    services: row.services.map((cs) => ({
      id: cs.id,
      serviceId: cs.serviceId,
      serviceName: cs.service.name,
      stage: cs.stage,
      value: cs.value,
      convertedAt: cs.convertedAt ? cs.convertedAt.toISOString() : null,
    })),
    _count: row._count,
  }));
}
