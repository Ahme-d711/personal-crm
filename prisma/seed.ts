import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  PrismaClient,
  ActivityType,
  TaskPriority,
  TaskStatus,
} from "../src/generated/prisma/client";

const connectionString =
  process.env.DATABASE_URL?.trim() || process.env.DIRECT_URL?.trim();

if (!connectionString || connectionString.startsWith("file:")) {
  console.error(
    "Missing PostgreSQL DATABASE_URL (or DIRECT_URL). Configure .env before running db:seed."
  );
  process.exit(1);
}

const pool = new Pool({ connectionString, max: 3 });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const existingCount = await prisma.contact.count();
  if (existingCount > 0) {
    console.log(`Database already has ${existingCount} contacts. Skipping seed.`);
    return;
  }

  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  const daysFromNow = (days: number) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const sara = await prisma.contact.create({
    data: {
      fullName: "سارة المنصور",
      phone: "+966 50 412 8891",
      email: "sara.almansour@noorventures.sa",
      company: "Noor Ventures",
      jobTitle: "مديرة المنتج",
      notes: "مهتمة بتجديد عقد الاستشارات في الربع القادم.",
    },
  });

  const omar = await prisma.contact.create({
    data: {
      fullName: "عمر الخطيب",
      phone: "+20 100 554 2310",
      email: "omar@atlascloud.io",
      company: "Atlas Cloud",
      jobTitle: "المدير التقني",
      notes: "يفضل التواصل عبر البريد الإلكتروني صباحاً.",
    },
  });

  const lina = await prisma.contact.create({
    data: {
      fullName: "Lina Haddad",
      phone: "+971 55 782 1190",
      email: "lina.haddad@cedardesign.ae",
      company: "Cedar Design Studio",
      jobTitle: "Creative Director",
      notes: "Referred by Sara for brand redesign collaboration.",
    },
  });

  await prisma.activity.createMany({
    data: [
      {
        contactId: sara.id,
        type: ActivityType.MEETING,
        title: "اجتماع مراجعة خطة الربع الثاني",
        description: "ناقشنا نطاق العمل والجدول الزمني للتسليم.",
        occurredAt: daysAgo(2),
      },
      {
        contactId: omar.id,
        type: ActivityType.CALL,
        title: "مكالمة متابعة تقنية",
        description: "تم الاتفاق على إرسال العرض الفني قبل نهاية الأسبوع.",
        occurredAt: daysAgo(1),
      },
      {
        contactId: lina.id,
        type: ActivityType.EMAIL,
        title: "Sent initial collaboration proposal",
        description: "Shared scope outline, pricing tiers, and timeline.",
        occurredAt: daysAgo(3),
      },
      {
        contactId: sara.id,
        type: ActivityType.NOTE,
        title: "ملاحظة حول الميزانية",
        description: "الميزانية المعتمدة تشمل المرحلة الأولى والثانية.",
        occurredAt: daysAgo(5),
      },
    ],
  });

  await prisma.task.createMany({
    data: [
      {
        contactId: sara.id,
        title: "إرسال مسودة العقد النهائية",
        description: "مراجعة البنود وإرسال ملف PDF موقع.",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: daysFromNow(2),
      },
      {
        contactId: omar.id,
        title: "متابعة الموافقة على العرض الفني",
        description: "الاتصال للتأكد من عدم وجود ملاحظات إضافية.",
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        dueDate: daysAgo(1),
      },
      {
        contactId: lina.id,
        title: "Schedule design kickoff call",
        description: "Send calendar invite for next Tuesday morning.",
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: daysFromNow(5),
      },
      {
        title: "مراجعة قائمة المتابعات الأسبوعية",
        description: "تحديث حالة جميع المهام المفتوحة وتنظيم الأولويات.",
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.LOW,
        dueDate: daysAgo(2),
        completedAt: daysAgo(2),
      },
    ],
  });

  console.log("Seeded sample contacts, activities, and tasks.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
