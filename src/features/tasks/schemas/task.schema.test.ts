import { describe, expect, it } from "vitest";
import {
  getNextTaskStatusOnToggle,
  resolveCompletedAt,
  taskSchema,
} from "./task.schema";

describe("taskSchema", () => {
  it("accepts a valid task with defaults", () => {
    const result = taskSchema.safeParse({
      title: "  Send proposal  ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Send proposal");
      expect(result.data.status).toBe("TODO");
      expect(result.data.priority).toBe("MEDIUM");
      expect(result.data.contactId).toBe("");
      expect(result.data.dueDate).toBe("");
    }
  });

  it("rejects invalid due dates", () => {
    const result = taskSchema.safeParse({
      title: "Call client",
      dueDate: "not-a-date",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.invalidDate");
    }
  });
});

describe("task status transitions", () => {
  const now = new Date("2026-12-09T12:00:00.000Z");
  const earlier = new Date("2026-12-08T09:00:00.000Z");

  it("sets completedAt when transitioning to COMPLETED", () => {
    expect(resolveCompletedAt("COMPLETED", null, now)).toEqual(now);
  });

  it("preserves existing completedAt if already completed", () => {
    expect(resolveCompletedAt("COMPLETED", earlier, now)).toEqual(earlier);
  });

  it("clears completedAt when reopening to TODO or IN_PROGRESS", () => {
    expect(resolveCompletedAt("TODO", earlier, now)).toBeNull();
    expect(resolveCompletedAt("IN_PROGRESS", earlier, now)).toBeNull();
  });

  it("toggles between COMPLETED and TODO", () => {
    expect(getNextTaskStatusOnToggle("TODO")).toBe("COMPLETED");
    expect(getNextTaskStatusOnToggle("IN_PROGRESS")).toBe("COMPLETED");
    expect(getNextTaskStatusOnToggle("COMPLETED")).toBe("TODO");
  });
});
