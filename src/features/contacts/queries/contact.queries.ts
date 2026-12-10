import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type {
  ContactDetail,
  ContactOption,
  ContactsFilterParams,
  PaginatedContacts,
} from "../types/contact.types";

const DEFAULT_PAGE_SIZE = 12;

export async function getContacts(
  params: ContactsFilterParams = {}
): Promise<PaginatedContacts> {
  const status = params.status === "archived" ? "archived" : "active";
  const search = params.search?.trim() ?? "";
  const company = params.company?.trim() ?? "";
  const pageSize = Math.max(1, Math.min(50, params.pageSize ?? DEFAULT_PAGE_SIZE));
  const requestedPage = Math.max(1, params.page ?? 1);

  const where: Prisma.ContactWhereInput = {
    archivedAt: status === "archived" ? { not: null } : null,
  };

  if (company) {
    where.company = company;
  }

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, companiesRows] = await Promise.all([
    prisma.contact.count({ where }),
    prisma.contact.findMany({
      where: {
        archivedAt: status === "archived" ? { not: null } : null,
        company: { not: null },
      },
      select: { company: true },
      distinct: ["company"],
      orderBy: { company: "asc" },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, totalPages);

  const rows = await prisma.contact.findMany({
    where,
    include: {
      services: {
        include: {
          service: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "asc" },
        take: 1,
      },
      _count: {
        select: {
          activities: true,
          tasks: true,
        },
      },
    },
    orderBy: [{ createdAt: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });

  const companies = companiesRows
    .map((row) => row.company)
    .filter((value): value is string => Boolean(value && value.trim().length > 0));

  return {
    items: rows.map((row) => ({
      id: row.id,
      fullName: row.fullName,
      phone: row.phone,
      email: row.email,
      company: row.company,
      jobTitle: row.jobTitle,
      notes: row.notes,
      stage: row.stage,
      primaryServiceId: row.services[0]?.serviceId ?? null,
      primaryServiceName: row.services[0]?.service.name ?? null,
      archivedAt: row.archivedAt ? row.archivedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      _count: row._count,
    })),
    total,
    page,
    pageSize,
    totalPages,
    companies,
  };
}

export async function getContactById(id: string): Promise<ContactDetail | null> {
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: {
      services: {
        include: {
          service: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
      stageHistory: {
        include: {
          service: { select: { id: true, name: true } },
        },
        orderBy: { changedAt: "desc" },
      },
      activities: {
        orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
        include: {
          contact: {
            select: { id: true, fullName: true },
          },
        },
      },
      tasks: {
        orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
        include: {
          contact: {
            select: { id: true, fullName: true },
          },
        },
      },
    },
  });

  if (!contact) return null;

  return {
    id: contact.id,
    fullName: contact.fullName,
    phone: contact.phone,
    email: contact.email,
    company: contact.company,
    jobTitle: contact.jobTitle,
    notes: contact.notes,
    stage: contact.stage,
    archivedAt: contact.archivedAt ? contact.archivedAt.toISOString() : null,
    createdAt: contact.createdAt.toISOString(),
    updatedAt: contact.updatedAt.toISOString(),
    services: contact.services.map((cs) => ({
      id: cs.id,
      serviceId: cs.serviceId,
      serviceName: cs.service.name,
      stage: cs.stage,
      value: cs.value,
      notes: cs.notes,
      startedAt: cs.startedAt.toISOString(),
      convertedAt: cs.convertedAt ? cs.convertedAt.toISOString() : null,
    })),
    stageHistory: contact.stageHistory.map((entry) => ({
      id: entry.id,
      fromStage: entry.fromStage,
      toStage: entry.toStage,
      note: entry.note,
      changedAt: entry.changedAt.toISOString(),
      service: entry.service,
    })),
    activities: contact.activities.map((activity) => ({
      id: activity.id,
      contactId: activity.contactId,
      type: activity.type,
      title: activity.title,
      description: activity.description,
      outcome: activity.outcome,
      nextStep: activity.nextStep,
      nextStepDate: activity.nextStepDate ? activity.nextStepDate.toISOString() : null,
      occurredAt: activity.occurredAt.toISOString(),
      createdAt: activity.createdAt.toISOString(),
      contact: activity.contact,
    })),
    tasks: contact.tasks.map((task) => ({
      id: task.id,
      contactId: task.contactId,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      completedAt: task.completedAt ? task.completedAt.toISOString() : null,
      createdAt: task.createdAt.toISOString(),
      contact: task.contact,
    })),
  };
}

export async function getActiveContactOptions(): Promise<ContactOption[]> {
  return prisma.contact.findMany({
    where: { archivedAt: null },
    select: {
      id: true,
      fullName: true,
      company: true,
    },
    orderBy: { fullName: "asc" },
  });
}
