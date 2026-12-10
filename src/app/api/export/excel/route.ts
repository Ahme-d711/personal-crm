import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { format } from "date-fns";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

function styleHeaderRow(sheet: ExcelJS.Worksheet) {
  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: "middle", horizontal: "left" };
  header.height = 24;
  sheet.views = [{ state: "frozen", ySplit: 1 }];
}

function formatDateCell(date: Date | null | undefined): string {
  return date ? format(date, "yyyy-MM-dd HH:mm") : "";
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [contacts, stageHistory, services, activities, tasks] = await Promise.all([
    prisma.contact.findMany({
      include: {
        services: {
          include: { service: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.contactStageHistory.findMany({
      include: {
        contact: { select: { fullName: true } },
        service: { select: { name: true } },
      },
      orderBy: { changedAt: "desc" },
    }),
    prisma.service.findMany({
      include: {
        _count: { select: { contactServices: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.activity.findMany({
      include: {
        contact: { select: { fullName: true } },
      },
      orderBy: { occurredAt: "desc" },
    }),
    prisma.task.findMany({
      include: {
        contact: { select: { fullName: true } },
      },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    }),
  ]);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Moghz CRM";
  workbook.created = new Date();

  // Sheet 1: Contacts
  const contactsSheet = workbook.addWorksheet("Contacts");
  contactsSheet.columns = [
    { header: "Full Name", key: "fullName", width: 26 },
    { header: "Stage", key: "stage", width: 15 },
    { header: "Services", key: "services", width: 28 },
    { header: "Company", key: "company", width: 22 },
    { header: "Job Title", key: "jobTitle", width: 20 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Email", key: "email", width: 26 },
    { header: "Status", key: "status", width: 12 },
    { header: "Notes", key: "notes", width: 36 },
    { header: "Created At", key: "createdAt", width: 18 },
  ];
  for (const c of contacts) {
    contactsSheet.addRow({
      fullName: c.fullName,
      stage: c.stage,
      services: c.services.map((s) => `${s.service.name} (${s.stage})`).join(", "),
      company: c.company ?? "",
      jobTitle: c.jobTitle ?? "",
      phone: c.phone ?? "",
      email: c.email ?? "",
      status: c.archivedAt ? "Archived" : "Active",
      notes: c.notes ?? "",
      createdAt: formatDateCell(c.createdAt),
    });
  }
  styleHeaderRow(contactsSheet);

  // Sheet 2: Stage History
  const historySheet = workbook.addWorksheet("Stage History");
  historySheet.columns = [
    { header: "Contact", key: "contact", width: 26 },
    { header: "From Stage", key: "fromStage", width: 15 },
    { header: "To Stage", key: "toStage", width: 15 },
    { header: "Service", key: "service", width: 24 },
    { header: "Note", key: "note", width: 40 },
    { header: "Changed At", key: "changedAt", width: 18 },
  ];
  for (const h of stageHistory) {
    historySheet.addRow({
      contact: h.contact.fullName,
      fromStage: h.fromStage ?? "",
      toStage: h.toStage,
      service: h.service?.name ?? "",
      note: h.note ?? "",
      changedAt: formatDateCell(h.changedAt),
    });
  }
  styleHeaderRow(historySheet);

  // Sheet 3: Services
  const servicesSheet = workbook.addWorksheet("Services");
  servicesSheet.columns = [
    { header: "Service Name", key: "name", width: 28 },
    { header: "Description", key: "description", width: 40 },
    { header: "Default Price", key: "defaultPrice", width: 15 },
    { header: "Active", key: "isActive", width: 12 },
    { header: "Enrolled Contacts", key: "enrolled", width: 18 },
    { header: "Created At", key: "createdAt", width: 18 },
  ];
  for (const s of services) {
    servicesSheet.addRow({
      name: s.name,
      description: s.description ?? "",
      defaultPrice: s.defaultPrice ?? "",
      isActive: s.isActive ? "Yes" : "No",
      enrolled: s._count.contactServices,
      createdAt: formatDateCell(s.createdAt),
    });
  }
  styleHeaderRow(servicesSheet);

  // Sheet 4: Activities
  const activitiesSheet = workbook.addWorksheet("Activities");
  activitiesSheet.columns = [
    { header: "Contact", key: "contact", width: 24 },
    { header: "Type", key: "type", width: 14 },
    { header: "Title", key: "title", width: 28 },
    { header: "Description", key: "description", width: 36 },
    { header: "Outcome", key: "outcome", width: 28 },
    { header: "Next Step", key: "nextStep", width: 28 },
    { header: "Next Step Date", key: "nextStepDate", width: 16 },
    { header: "Occurred At", key: "occurredAt", width: 18 },
  ];
  for (const a of activities) {
    activitiesSheet.addRow({
      contact: a.contact.fullName,
      type: a.type,
      title: a.title,
      description: a.description ?? "",
      outcome: a.outcome ?? "",
      nextStep: a.nextStep ?? "",
      nextStepDate: a.nextStepDate ? format(a.nextStepDate, "yyyy-MM-dd") : "",
      occurredAt: formatDateCell(a.occurredAt),
    });
  }
  styleHeaderRow(activitiesSheet);

  // Sheet 5: Tasks
  const tasksSheet = workbook.addWorksheet("Tasks");
  tasksSheet.columns = [
    { header: "Title", key: "title", width: 28 },
    { header: "Contact", key: "contact", width: 24 },
    { header: "Priority", key: "priority", width: 12 },
    { header: "Status", key: "status", width: 14 },
    { header: "Due Date", key: "dueDate", width: 14 },
    { header: "Completed At", key: "completedAt", width: 18 },
    { header: "Description", key: "description", width: 36 },
  ];
  for (const t of tasks) {
    tasksSheet.addRow({
      title: t.title,
      contact: t.contact?.fullName ?? "",
      priority: t.priority,
      status: t.status,
      dueDate: t.dueDate ? format(t.dueDate, "yyyy-MM-dd") : "",
      completedAt: formatDateCell(t.completedAt),
      description: t.description ?? "",
    });
  }
  styleHeaderRow(tasksSheet);

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `moghz-crm-export-${format(new Date(), "yyyy-MM-dd")}.xlsx`;

  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
