import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  ActivityType,
  PrismaClient,
  TaskPriority,
  TaskStatus,
} from "@/generated/prisma/client";
import { computeDashboardMetrics } from "@/features/dashboard/queries/dashboard.calculations";
import { resolveCompletedAt } from "@/features/tasks/schemas/task.schema";
import { parseLocalDateInput } from "@/lib/utils/date";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

const testDatabaseUrl = process.env.TEST_DATABASE_URL?.trim();

describe("CRM PostgreSQL database integration", () => {
  let pool: Pool;
  let prisma: PrismaClient;

  beforeAll(async () => {
    if (!testDatabaseUrl) {
      throw new Error(
        "TEST_DATABASE_URL is required to run PostgreSQL integration tests. " +
          "Run `npm run test:integration:docker` to use a disposable local PostgreSQL container, " +
          "or set TEST_DATABASE_URL to an isolated test PostgreSQL database."
      );
    }

    pool = new Pool({ connectionString: testDatabaseUrl, max: 3 });
    const adapter = new PrismaPg(pool);
    prisma = new PrismaClient({ adapter });

    // Clean any leftover rows in the isolated test database
    await prisma.activity.deleteMany();
    await prisma.task.deleteMany();
    await prisma.contact.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.activity.deleteMany();
      await prisma.task.deleteMany();
      await prisma.contact.deleteMany();
      await prisma.user.deleteMany();
      await prisma.$disconnect();
    }
    if (pool) {
      await pool.end();
    }
  });

  it("supports contact CRUD, case-insensitive search, soft archive/restore, and preserves related records", async () => {
    const created = await prisma.contact.create({
      data: {
        fullName: "Sara Al-Mansour",
        phone: "+966 50 111 2222",
        email: "Sara@Noor.SA",
        company: "Noor Ventures",
        jobTitle: "Product Lead",
        notes: "Initial note",
      },
    });

    const updated = await prisma.contact.update({
      where: { id: created.id },
      data: { jobTitle: "VP of Product" },
    });
    expect(updated.jobTitle).toBe("VP of Product");

    const activity = await prisma.activity.create({
      data: {
        contactId: created.id,
        type: ActivityType.CALL,
        title: "Discovery call",
        occurredAt: new Date("2026-12-08T10:00:00.000Z"),
      },
    });

    const task = await prisma.task.create({
      data: {
        contactId: created.id,
        title: "Send proposal",
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        dueDate: parseLocalDateInput("2026-12-10"),
      },
    });

    // PostgreSQL case-insensitive search
    const foundByEmail = await prisma.contact.findMany({
      where: {
        archivedAt: null,
        email: { contains: "noor.sa", mode: "insensitive" },
      },
    });
    expect(foundByEmail).toHaveLength(1);

    // Soft archive
    await prisma.contact.update({
      where: { id: created.id },
      data: { archivedAt: new Date() },
    });

    const activeCount = await prisma.contact.count({ where: { archivedAt: null } });
    const archivedCount = await prisma.contact.count({
      where: { archivedAt: { not: null } },
    });
    expect(activeCount).toBe(0);
    expect(archivedCount).toBe(1);

    // Related activity & task are preserved while contact is archived
    const persistedActivity = await prisma.activity.findUnique({
      where: { id: activity.id },
      include: { contact: true },
    });
    const persistedTask = await prisma.task.findUnique({
      where: { id: task.id },
      include: { contact: true },
    });
    expect(persistedActivity?.contact.id).toBe(created.id);
    expect(persistedTask?.contact?.id).toBe(created.id);

    // Restore contact
    await prisma.contact.update({
      where: { id: created.id },
      data: { archivedAt: null },
    });
    expect(await prisma.contact.count({ where: { archivedAt: null } })).toBe(1);
  });

  it("handles chronological activities, standalone tasks, completion/reopen, user auth, and real dashboard metrics", async () => {
    const user = await prisma.user.create({
      data: {
        email: "admin@personal-crm.local",
        name: "Admin",
        passwordHash: hashPassword("Admin@12345"),
      },
    });
    expect(verifyPassword("Admin@12345", user.passwordHash)).toBe(true);

    const contact = await prisma.contact.create({
      data: {
        fullName: "Omar Al-Khatib",
        company: "Atlas Cloud",
      },
    });

    const olderActivity = await prisma.activity.create({
      data: {
        contactId: contact.id,
        type: ActivityType.NOTE,
        title: "Earlier note",
        occurredAt: new Date("2026-12-01T09:00:00.000Z"),
      },
    });

    const newerActivity = await prisma.activity.create({
      data: {
        contactId: contact.id,
        type: ActivityType.MEETING,
        title: "Latest meeting",
        occurredAt: new Date("2026-12-09T11:00:00.000Z"),
      },
    });

    const timeline = await prisma.activity.findMany({
      where: { contactId: contact.id },
      orderBy: [{ occurredAt: "desc" }],
    });
    expect(timeline.map((a) => a.id)).toEqual([newerActivity.id, olderActivity.id]);

    const edited = await prisma.activity.update({
      where: { id: olderActivity.id },
      data: { title: "Updated note" },
    });
    expect(edited.title).toBe("Updated note");

    await prisma.activity.delete({ where: { id: olderActivity.id } });
    expect(await prisma.activity.findUnique({ where: { id: olderActivity.id } })).toBeNull();

    const standalone = await prisma.task.create({
      data: {
        title: "Review quarterly goals",
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        dueDate: parseLocalDateInput("2026-12-09"),
      },
    });
    expect(standalone.contactId).toBeNull();

    const overdue = await prisma.task.create({
      data: {
        contactId: contact.id,
        title: "Overdue follow-up",
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: parseLocalDateInput("2026-12-07"),
      },
    });

    const completedAt = resolveCompletedAt("COMPLETED", null, new Date("2026-12-09T12:00:00Z"));
    const completedTask = await prisma.task.update({
      where: { id: standalone.id },
      data: { status: TaskStatus.COMPLETED, completedAt },
    });
    expect(completedTask.completedAt).not.toBeNull();

    const reopenedTask = await prisma.task.update({
      where: { id: standalone.id },
      data: {
        status: TaskStatus.TODO,
        completedAt: resolveCompletedAt("TODO", completedTask.completedAt),
      },
    });
    expect(reopenedTask.completedAt).toBeNull();

    const referenceDate = new Date(2026, 11, 9, 15, 0, 0);
    const [activeContactsCount, totalActivitiesCount, allTasks] = await Promise.all([
      prisma.contact.count({ where: { archivedAt: null } }),
      prisma.activity.count(),
      prisma.task.findMany({ select: { status: true, dueDate: true } }),
    ]);

    const metrics = computeDashboardMetrics({
      activeContactsCount,
      totalActivitiesCount,
      tasks: allTasks,
      referenceDate,
    });

    expect(metrics.activeContacts).toBe(2);
    expect(metrics.totalActivities).toBe(2);
    expect(metrics.pendingTasks).toBe(3);
    expect(metrics.overdueTasks).toBe(1);
    expect(metrics.upcomingFollowUps).toBe(2);

    await prisma.task.update({
      where: { id: overdue.id },
      data: { status: TaskStatus.COMPLETED, completedAt: new Date() },
    });

    const updatedTasks = await prisma.task.findMany({
      select: { status: true, dueDate: true },
    });
    const updatedMetrics = computeDashboardMetrics({
      activeContactsCount,
      totalActivitiesCount,
      tasks: updatedTasks,
      referenceDate,
    });
    expect(updatedMetrics.overdueTasks).toBe(0);
    expect(updatedMetrics.pendingTasks).toBe(2);
  });
});
