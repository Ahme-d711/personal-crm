import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { ActivitiesFilterParams, ActivityItem } from "../types/activity.types";

export async function getActivities(
  params: ActivitiesFilterParams = {}
): Promise<ActivityItem[]> {
  const where: Prisma.ActivityWhereInput = {};

  if (params.type && params.type !== "ALL") {
    where.type = params.type;
  }

  if (params.contactId && params.contactId !== "ALL") {
    where.contactId = params.contactId;
  }

  const rows = await prisma.activity.findMany({
    where,
    include: {
      contact: {
        select: {
          id: true,
          fullName: true,
          company: true,
          archivedAt: true,
        },
      },
    },
    orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
    take: 200,
  });

  return rows.map((row) => ({
    id: row.id,
    contactId: row.contactId,
    type: row.type,
    title: row.title,
    description: row.description,
    occurredAt: row.occurredAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    contact: {
      id: row.contact.id,
      fullName: row.contact.fullName,
      company: row.contact.company,
      archivedAt: row.contact.archivedAt ? row.contact.archivedAt.toISOString() : null,
    },
  }));
}
