import { describe, expect, it } from "vitest";
import { activitySchema } from "./activity.schema";

describe("activitySchema", () => {
  it("accepts a valid activity and trims text fields", () => {
    const result = activitySchema.safeParse({
      contactId: "c1234567890",
      type: "CALL",
      title: "  Follow-up call  ",
      description: "  Discussed Q2 deliverables  ",
      occurredAt: "2026-12-09T14:30",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Follow-up call");
      expect(result.data.description).toBe("Discussed Q2 deliverables");
    }
  });

  it("requires a contactId", () => {
    const result = activitySchema.safeParse({
      contactId: "  ",
      type: "NOTE",
      title: "Quick note",
      occurredAt: "2026-12-09T10:00",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.contactRequired");
    }
  });

  it("rejects invalid activity types", () => {
    const result = activitySchema.safeParse({
      contactId: "c123",
      type: "SMS",
      title: "Message",
      occurredAt: "2026-12-09T10:00",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid dates", () => {
    const result = activitySchema.safeParse({
      contactId: "c123",
      type: "MEETING",
      title: "Weekly sync",
      occurredAt: "invalid-date",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("validation.invalidDate");
    }
  });
});
