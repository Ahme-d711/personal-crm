import { z } from "zod";

export const serviceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "validation.serviceNameRequired")
    .min(2, "validation.serviceNameTooShort")
    .max(120, "validation.serviceNameTooLong"),
  description: z
    .string()
    .trim()
    .max(2000, "validation.descriptionTooLong")
    .optional()
    .default(""),
  defaultPrice: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) >= 0),
      { message: "validation.invalidPrice" }
    )
    .optional()
    .default(""),
  isActive: z.boolean().default(true),
});

export type ServiceFormValues = z.input<typeof serviceSchema>;
export type ServiceParsedValues = z.output<typeof serviceSchema>;

export function parseOptionalPrice(value: string | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isNaN(num) ? null : num;
}
