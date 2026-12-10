import { endOfDay, startOfDay, subDays, subMonths, subYears } from "date-fns";
import { prisma } from "@/lib/db/prisma";
import { parseLocalDateInput } from "@/lib/utils/date";
import type { Prisma } from "@/generated/prisma/client";
import type { ActivitiesFilterParams, ActivityItem } from "../types/activity.types";

export function buildActivitiesWhere(
  params: ActivitiesFilterParams = {},
  referenceDate: Date = new Date()
): Prisma.ActivityWhereInput {
  const where: Prisma.ActivityWhereInput = {};

  if (params.type && params.type !== "ALL") {
    where.type = params.type;
  }

  if (params.contactId && params.contactId !== "ALL") {
    where.contactId = params.contactId;
  }

  const range = params.range ?? "all";
  if (range === "day") {
    where.occurredAt = { gte: subDays(referenceDate, 1) };
  } else if (range === "week") {
    where.occurredAt = { gte: startOfDay(subDays(referenceDate, 7)) };
  } else if (range === "month") {
    where.occurredAt = { gte: startOfDay(subMonths(referenceDate, 1)) };
  } else if (range === "year") {
    where.occurredAt = { gte: startOfDay(subYears(referenceDate, 1)) };
  } else if (range === "custom") {
    const fromDate = parseLocalDateInput(params.from);
    const toDate = parseLocalDateInput(params.to);

    if (fromDate && toDate) {
      where.occurredAt = {
        gte: startOfDay(fromDate),
        lte: endOfDay(toDate),
      };
    } else if (fromDate) {
      where.occurredAt = {
        gte: startOfDay(fromDate),
        lte: endOfDay(fromDate),
      };
    } else if (toDate) {
      where.occurredAt = {
        lte: endOfDay(toDate),
      };
    }
  }

  return where;
}

export async function getActivities(
  params: ActivitiesFilterParams = {}
): Promise<ActivityItem[]> {
  const where = buildActivitiesWhere(params);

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
    take: 500,
  });

  return rows.map((row) => ({
    id: row.id,
    contactId: row.contactId,
    type: row.type,
    title: row.title,
    description: row.description,
    outcome: row.outcome,
    nextStep: row.nextStep,
    nextStepDate: row.nextStepDate ? row.nextStepDate.toISOString() : null,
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
