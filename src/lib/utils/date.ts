import {
  addDays,
  endOfDay,
  format,
  formatDistanceToNow,
  isAfter,
  isBefore,
  startOfDay,
} from "date-fns";
import { arSA, enUS } from "date-fns/locale";
import type { AppLocale } from "@/i18n/config";

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function getDateFnsLocale(locale: AppLocale) {
  return locale === "ar" ? arSA : enUS;
}

/**
 * Parses a YYYY-MM-DD string as local noon (12:00:00) to avoid UTC midnight
 * off-by-one timezone shifts in both positive and negative UTC offsets.
 * Also rejects calendar-invalid dates like 2026-02-31.
 */
export function parseLocalDateInput(value: string | null | undefined): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  const match = DATE_ONLY_REGEX.exec(trimmed);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day, 12, 0, 0, 0);
    if (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    ) {
      return date;
    }
    return null;
  }

  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(date: Date | string, locale: AppLocale, pattern = "PPP"): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, pattern, { locale: getDateFnsLocale(locale) });
}

export function formatDateTime(date: Date | string, locale: AppLocale): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, "PPp", { locale: getDateFnsLocale(locale) });
}

export function formatRelativeDate(date: Date | string, locale: AppLocale): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(parsed, {
    addSuffix: true,
    locale: getDateFnsLocale(locale),
  });
}

export function toDateInputValue(date: Date | string | null | undefined): string {
  if (!date) return "";
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, "yyyy-MM-dd");
}

export function toDateTimeLocalValue(date: Date | string | null | undefined): string {
  if (!date) return "";
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(parsed, "yyyy-MM-dd'T'HH:mm");
}

export interface TaskDateCheckInput {
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  dueDate: Date | string | null | undefined;
}

/**
 * A task is overdue if it is not completed, has a dueDate, and the dueDate is before today's start.
 * Tasks due today are NOT overdue.
 */
export function isTaskOverdue(task: TaskDateCheckInput, referenceDate: Date = new Date()): boolean {
  if (task.status === "COMPLETED" || !task.dueDate) {
    return false;
  }
  const due = typeof task.dueDate === "string" ? new Date(task.dueDate) : task.dueDate;
  return isBefore(due, startOfDay(referenceDate));
}

/**
 * A task is upcoming if it is not completed, has a dueDate, and falls between today's start and N days ahead (inclusive).
 */
export function isTaskUpcoming(
  task: TaskDateCheckInput,
  referenceDate: Date = new Date(),
  daysAhead = 7
): boolean {
  if (task.status === "COMPLETED" || !task.dueDate) {
    return false;
  }
  const due = typeof task.dueDate === "string" ? new Date(task.dueDate) : task.dueDate;
  const todayStart = startOfDay(referenceDate);
  const windowEnd = endOfDay(addDays(referenceDate, daysAhead));
  return !isBefore(due, todayStart) && !isAfter(due, windowEnd);
}

export function formatNumber(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(locale === "ar" ? "ar-EG" : "en-US").format(value);
}
