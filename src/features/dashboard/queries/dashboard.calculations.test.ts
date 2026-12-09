import { describe, expect, it } from "vitest";
import { computeDashboardMetrics } from "./dashboard.calculations";

describe("computeDashboardMetrics", () => {
  const referenceDate = new Date("2026-12-09T12:00:00.000Z");

  it("aggregates active contacts, activities, pending, overdue, and upcoming counts accurately", () => {
    const metrics = computeDashboardMetrics({
      activeContactsCount: 14,
      totalActivitiesCount: 37,
      referenceDate,
      tasks: [
        // Overdue (TODO)
        { status: "TODO", dueDate: "2026-12-07T10:00:00.000Z" },
        // Overdue (IN_PROGRESS)
        { status: "IN_PROGRESS", dueDate: "2026-12-08T10:00:00.000Z" },
        // Upcoming (today)
        { status: "TODO", dueDate: "2026-12-09T16:00:00.000Z" },
        // Upcoming (+3 days)
        { status: "IN_PROGRESS", dueDate: "2026-12-12T10:00:00.000Z" },
        // Future beyond 7 days (pending only)
        { status: "TODO", dueDate: "2026-12-25T10:00:00.000Z" },
        // No due date (pending only)
        { status: "TODO", dueDate: null },
        // Completed yesterday (excluded from pending, overdue, upcoming)
        { status: "COMPLETED", dueDate: "2026-12-08T10:00:00.000Z" },
      ],
    });

    expect(metrics).toEqual({
      activeContacts: 14,
      totalActivities: 37,
      pendingTasks: 6,
      overdueTasks: 2,
      upcomingFollowUps: 2,
    });
  });

  it("returns zeroes cleanly for an empty CRM", () => {
    const metrics = computeDashboardMetrics({
      activeContactsCount: 0,
      totalActivitiesCount: 0,
      tasks: [],
      referenceDate,
    });

    expect(metrics).toEqual({
      activeContacts: 0,
      totalActivities: 0,
      pendingTasks: 0,
      overdueTasks: 0,
      upcomingFollowUps: 0,
    });
  });
});
