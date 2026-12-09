import { addDays, endOfDay, startOfDay } from "date-fns";
import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { TaskItem, TasksFilterParams } from "../types/task.types";

export async function getTasks(params: TasksFilterParams = {}): Promise<TaskItem[]> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const upcomingEnd = endOfDay(addDays(now, 7));

  const where: Prisma.TaskWhereInput = {};

  if (params.contactId && params.contactId !== "ALL") {
    where.contactId = params.contactId;
  }

  if (params.priority && params.priority !== "ALL") {
    where.priority = params.priority;
  }

  // View tabs take precedence for quick filtering
  if (params.view === "completed") {
    where.status = "COMPLETED";
  } else if (params.view === "overdue") {
    where.status = { not: "COMPLETED" };
    where.dueDate = { lt: todayStart };
  } else if (params.view === "upcoming") {
    where.status = { not: "COMPLETED" };
    where.dueDate = { gte: todayStart, lte: upcomingEnd };
  } else {
    if (params.status && params.status !== "ALL") {
      where.status = params.status;
    }

    if (params.due === "overdue") {
      where.status = where.status ?? { not: "COMPLETED" };
      where.dueDate = { lt: todayStart };
    } else if (params.due === "upcoming") {
      where.status = where.status ?? { not: "COMPLETED" };
      where.dueDate = { gte: todayStart, lte: upcomingEnd };
    } else if (params.due === "today") {
      where.dueDate = { gte: todayStart, lte: todayEnd };
    } else if (params.due === "noDueDate") {
      where.dueDate = null;
    }
  }

  const rows = await prisma.task.findMany({
    where,
    include: {
      contact: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    take: 250,
  });

  return rows.map((row) => ({
    id: row.id,
    contactId: row.contactId,
    title: row.title,
    description: row.description,
    status: row.status,
    priority: row.priority,
    dueDate: row.dueDate ? row.dueDate.toISOString() : null,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    contact: row.contact,
  }));
}
