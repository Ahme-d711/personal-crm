import { z } from "zod";
import { parseLocalDateInput } from "@/lib/utils/date";

export const TASK_STATUSES = ["TODO", "IN_PROGRESS", "COMPLETED"] as const;
export type TaskStatusValue = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type TaskPriorityValue = (typeof TASK_PRIORITIES)[number];

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "validation.titleRequired")
    .min(2, "validation.titleTooShort")
    .max(160, "validation.titleTooLong"),
  description: z
    .string()
    .trim()
    .max(4000, "validation.descriptionTooLong")
    .optional()
    .default(""),
  contactId: z.string().trim().optional().default(""),
  status: z
    .enum(TASK_STATUSES, {
      message: "validation.invalidTaskStatus",
    })
    .default("TODO"),
  priority: z
    .enum(TASK_PRIORITIES, {
      message: "validation.invalidTaskPriority",
    })
    .default("MEDIUM"),
  dueDate: z
    .string()
    .trim()
    .refine((value) => value === "" || parseLocalDateInput(value) !== null, {
      message: "validation.invalidDate",
    })
    .optional()
    .default(""),
});

export type TaskFormValues = z.input<typeof taskSchema>;
export type TaskParsedValues = z.output<typeof taskSchema>;

/**
 * Pure status transition rule for completedAt timestamps.
 */
export function resolveCompletedAt(
  nextStatus: TaskStatusValue,
  currentCompletedAt: Date | null,
  now: Date = new Date()
): Date | null {
  if (nextStatus === "COMPLETED") {
    return currentCompletedAt ?? now;
  }
  return null;
}

/**
 * Pure helper to determine next status when toggling completion.
 */
export function getNextTaskStatusOnToggle(currentStatus: TaskStatusValue): TaskStatusValue {
  return currentStatus === "COMPLETED" ? "TODO" : "COMPLETED";
}
