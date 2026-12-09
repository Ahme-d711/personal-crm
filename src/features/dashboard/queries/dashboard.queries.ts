import { addDays, endOfDay, startOfDay } from "date-fns";
import { prisma } from "@/lib/db/prisma";
import type { ActivityType, TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { computeDashboardMetrics, type DashboardMetrics } from "./dashboard.calculations";

export interface DashboardTaskSummary {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  contact: {
    id: string;
    fullName: string;
  } | null;
}

export interface DashboardActivitySummary {
  id: string;
  type: ActivityType;
  title: string;
  occurredAt: string;
  contact: {
    id: string;
    fullName: string;
  };
}

export interface DashboardContactSummary {
  id: string;
  fullName: string;
  company: string | null;
  jobTitle: string | null;
  createdAt: string;
}

export interface DashboardData {
  metrics: DashboardMetrics;
  overdueTasks: DashboardTaskSummary[];
  upcomingTasks: DashboardTaskSummary[];
  recentActivities: DashboardActivitySummary[];
  recentContacts: DashboardContactSummary[];
}

export async function getDashboardData(): Promise<DashboardData> {
  const now = new Date();
  const todayStart = startOfDay(now);
  const upcomingEnd = endOfDay(addDays(now, 7));

  const [
    activeContactsCount,
    totalActivitiesCount,
    openTasksForMetrics,
    overdueRows,
    upcomingRows,
    recentActivityRows,
    recentContactRows,
  ] = await Promise.all([
    prisma.contact.count({ where: { archivedAt: null } }),
    prisma.activity.count(),
    prisma.task.findMany({
      where: { status: { not: "COMPLETED" } },
      select: { status: true, dueDate: true },
    }),
    prisma.task.findMany({
      where: {
        status: { not: "COMPLETED" },
        dueDate: { lt: todayStart },
      },
      include: {
        contact: { select: { id: true, fullName: true } },
      },
      orderBy: [{ dueDate: "asc" }],
      take: 5,
    }),
    prisma.task.findMany({
      where: {
        status: { not: "COMPLETED" },
        dueDate: { gte: todayStart, lte: upcomingEnd },
      },
      include: {
        contact: { select: { id: true, fullName: true } },
      },
      orderBy: [{ dueDate: "asc" }],
      take: 5,
    }),
    prisma.activity.findMany({
      include: {
        contact: { select: { id: true, fullName: true } },
      },
      orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
      take: 5,
    }),
    prisma.contact.findMany({
      where: { archivedAt: null },
      select: {
        id: true,
        fullName: true,
        company: true,
        jobTitle: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const metrics = computeDashboardMetrics({
    activeContactsCount,
    totalActivitiesCount,
    tasks: openTasksForMetrics,
    referenceDate: now,
  });

  return {
    metrics,
    overdueTasks: overdueRows.map((row) => ({
      id: row.id,
      title: row.title,
      status: row.status,
      priority: row.priority,
      dueDate: row.dueDate ? row.dueDate.toISOString() : null,
      contact: row.contact,
    })),
    upcomingTasks: upcomingRows.map((row) => ({
      id: row.id,
      title: row.title,
      status: row.status,
      priority: row.priority,
      dueDate: row.dueDate ? row.dueDate.toISOString() : null,
      contact: row.contact,
    })),
    recentActivities: recentActivityRows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      occurredAt: row.occurredAt.toISOString(),
      contact: row.contact,
    })),
    recentContacts: recentContactRows.map((row) => ({
      id: row.id,
      fullName: row.fullName,
      company: row.company,
      jobTitle: row.jobTitle,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}
