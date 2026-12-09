import { describe, expect, it } from "vitest";
import {
  isTaskOverdue,
  isTaskUpcoming,
  parseLocalDateInput,
  toDateInputValue,
} from "./date";
import { getInitials } from "./format";
import { isValidPalette } from "@/config/themes";
import { getDirection } from "@/i18n/config";

describe("parseLocalDateInput", () => {
  it("parses YYYY-MM-DD as local noon and round-trips without off-by-one shift", () => {
    const parsed = parseLocalDateInput("2026-12-09");
    expect(parsed).not.toBeNull();
    expect(parsed?.getFullYear()).toBe(2026);
    expect(parsed?.getMonth()).toBe(11);
    expect(parsed?.getDate()).toBe(9);
    expect(parsed?.getHours()).toBe(12);
    expect(toDateInputValue(parsed)).toBe("2026-12-09");
  });

  it("never classifies a task due today (date-only input) as overdue", () => {
    const dueToday = parseLocalDateInput("2026-12-09");
    const lateEvening = new Date(2026, 11, 9, 23, 59, 0);
    expect(isTaskOverdue({ status: "TODO", dueDate: dueToday }, lateEvening)).toBe(false);
    expect(isTaskUpcoming({ status: "TODO", dueDate: dueToday }, lateEvening)).toBe(true);
  });

  it("rejects calendar-invalid dates and returns null for empty input", () => {
    expect(parseLocalDateInput("2026-02-31")).toBeNull();
    expect(parseLocalDateInput("2026-13-01")).toBeNull();
    expect(parseLocalDateInput("not-a-date")).toBeNull();
    expect(parseLocalDateInput("")).toBeNull();
    expect(parseLocalDateInput("   ")).toBeNull();
    expect(parseLocalDateInput(null)).toBeNull();
  });
});

describe("task date calculations", () => {
  const reference = new Date(2026, 11, 9, 14, 0, 0);

  it("marks incomplete tasks due before today as overdue", () => {
    expect(
      isTaskOverdue({ status: "TODO", dueDate: parseLocalDateInput("2026-12-08") }, reference)
    ).toBe(true);
    expect(
      isTaskOverdue(
        { status: "IN_PROGRESS", dueDate: parseLocalDateInput("2026-12-01") },
        reference
      )
    ).toBe(true);
  });

  it("does not mark completed, today, future, or undated tasks as overdue", () => {
    expect(
      isTaskOverdue(
        { status: "COMPLETED", dueDate: parseLocalDateInput("2026-12-01") },
        reference
      )
    ).toBe(false);
    expect(
      isTaskOverdue({ status: "TODO", dueDate: parseLocalDateInput("2026-12-09") }, reference)
    ).toBe(false);
    expect(
      isTaskOverdue({ status: "TODO", dueDate: parseLocalDateInput("2026-12-12") }, reference)
    ).toBe(false);
    expect(isTaskOverdue({ status: "TODO", dueDate: null }, reference)).toBe(false);
  });

  it("marks incomplete tasks due within the next 7 days as upcoming", () => {
    expect(
      isTaskUpcoming({ status: "TODO", dueDate: parseLocalDateInput("2026-12-09") }, reference)
    ).toBe(true);
    expect(
      isTaskUpcoming(
        { status: "IN_PROGRESS", dueDate: parseLocalDateInput("2026-12-16") },
        reference
      )
    ).toBe(true);
  });

  it("excludes overdue, beyond-7-day, completed, and undated tasks from upcoming", () => {
    expect(
      isTaskUpcoming({ status: "TODO", dueDate: parseLocalDateInput("2026-12-08") }, reference)
    ).toBe(false);
    expect(
      isTaskUpcoming({ status: "TODO", dueDate: parseLocalDateInput("2026-12-20") }, reference)
    ).toBe(false);
    expect(
      isTaskUpcoming(
        { status: "COMPLETED", dueDate: parseLocalDateInput("2026-12-10") },
        reference
      )
    ).toBe(false);
    expect(isTaskUpcoming({ status: "TODO", dueDate: null }, reference)).toBe(false);
  });
});

describe("formatting and config helpers", () => {
  it("computes initials cleanly", () => {
    expect(getInitials("Sara Al-Mansour")).toBe("SA");
    expect(getInitials("Omar")).toBe("OM");
    expect(getInitials("  ")).toBe("?");
  });

  it("validates palette names", () => {
    expect(isValidPalette("default")).toBe(true);
    expect(isValidPalette("ocean")).toBe(true);
    expect(isValidPalette("forest")).toBe(true);
    expect(isValidPalette("violet")).toBe(true);
    expect(isValidPalette("sunset")).toBe(false);
  });

  it("resolves locale text direction", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
  });
});
