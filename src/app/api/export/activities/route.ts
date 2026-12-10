import ExcelJS from "exceljs";
import { NextResponse, type NextRequest } from "next/server";
import { format } from "date-fns";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { buildActivitiesWhere } from "@/features/activities/queries/activity.queries";
import {
  ACTIVITY_TYPES,
  type ActivityTypeValue,
} from "@/features/activities/schemas/activity.schema";
import {
  ACTIVITY_DATE_RANGES,
  type ActivityDateRange,
} from "@/features/activities/types/activity.types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = request.nextUrl.searchParams;
  const rawType = sp.get("type")?.trim() ?? "";
  const type: ActivityTypeValue | "ALL" = (
    ACTIVITY_TYPES as readonly string[]
  ).includes(rawType)
    ? (rawType as ActivityTypeValue)
    : "ALL";

  const contactId = sp.get("contactId")?.trim() || undefined;
  const rawRange = sp.get("range")?.trim() ?? "all";
  const range: ActivityDateRange = (
    ACTIVITY_DATE_RANGES as readonly string[]
  ).includes(rawRange)
    ? (rawRange as ActivityDateRange)
    : "all";

  const from = sp.get("from")?.trim() || undefined;
  const to = sp.get("to")?.trim() || undefined;

  const where = buildActivitiesWhere({ type, contactId, range, from, to });

  const activities = await prisma.activity.findMany({
    where,
    include: {
      contact: {
        select: {
          fullName: true,
          company: true,
          stage: true,
        },
      },
    },
    orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }],
  });

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Moghz CRM";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Activities");
  sheet.columns = [
    { header: "Contact", key: "contact", width: 24 },
    { header: "Company", key: "company", width: 22 },
    { header: "Stage", key: "stage", width: 14 },
    { header: "Type", key: "type", width: 12 },
    { header: "Title", key: "title", width: 28 },
    { header: "Description", key: "description", width: 38 },
    { header: "Outcome", key: "outcome", width: 28 },
    { header: "Next Step", key: "nextStep", width: 28 },
    { header: "Next Step Date", key: "nextStepDate", width: 16 },
    { header: "Occurred At", key: "occurredAt", width: 18 },
  ];

  for (const a of activities) {
    sheet.addRow({
      contact: a.contact.fullName,
      company: a.contact.company ?? "",
      stage: a.contact.stage,
      type: a.type,
      title: a.title,
      description: a.description ?? "",
      outcome: a.outcome ?? "",
      nextStep: a.nextStep ?? "",
      nextStepDate: a.nextStepDate ? format(a.nextStepDate, "yyyy-MM-dd") : "",
      occurredAt: format(a.occurredAt, "yyyy-MM-dd HH:mm"),
    });
  }

  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: "middle", horizontal: "left" };
  header.height = 24;
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const parts = ["moghz-crm-activities"];
  if (type !== "ALL") parts.push(type.toLowerCase());
  if (range !== "all") parts.push(range);
  parts.push(format(new Date(), "yyyy-MM-dd"));
  const filename = `${parts.join("-")}.xlsx`;

  const buffer = await workbook.xlsx.writeBuffer();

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
