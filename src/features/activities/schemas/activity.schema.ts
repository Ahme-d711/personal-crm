import { z } from "zod";
import { parseLocalDateInput } from "@/lib/utils/date";

export const ACTIVITY_TYPES = [
  "CALL",
  "MEETING",
  "VISIT",
  "EMAIL",
  "NOTE",
  "OTHER",
] as const;
export type ActivityTypeValue = (typeof ACTIVITY_TYPES)[number];

export const activitySchema = z.object({
  contactId: z.string().trim().min(1, "validation.contactRequired"),
  type: z.enum(ACTIVITY_TYPES, {
    message: "validation.invalidActivityType",
  }),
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
  outcome: z
    .string()
    .trim()
    .max(1000, "validation.descriptionTooLong")
    .optional()
    .default(""),
  nextStep: z
    .string()
    .trim()
    .max(500, "validation.descriptionTooLong")
    .optional()
    .default(""),
  nextStepDate: z
    .string()
    .trim()
    .refine((value) => value === "" || parseLocalDateInput(value) !== null, {
      message: "validation.invalidDate",
    })
    .optional()
    .default(""),
  createFollowUpTask: z.boolean().optional().default(false),
  occurredAt: z
    .string()
    .trim()
    .min(1, "validation.invalidDate")
    .refine((value) => !Number.isNaN(new Date(value).getTime()), {
      message: "validation.invalidDate",
    }),
});

export type ActivityFormValues = z.input<typeof activitySchema>;
export type ActivityParsedValues = z.output<typeof activitySchema>;
