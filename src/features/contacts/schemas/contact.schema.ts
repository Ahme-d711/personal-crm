import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "validation.fullNameRequired")
    .min(2, "validation.fullNameTooShort")
    .max(120, "validation.fullNameTooLong"),
  company: z
    .string()
    .trim()
    .min(1, "validation.companyRequired")
    .min(2, "validation.companyTooShort")
    .max(120, "validation.companyTooLong"),
  serviceId: z.string().trim().min(1, "validation.serviceRequired"),
  phone: z
    .string()
    .trim()
    .max(40, "validation.phoneTooLong")
    .optional()
    .default(""),
  email: z
    .string()
    .trim()
    .max(160, "validation.invalidEmail")
    .refine((value) => value === "" || EMAIL_REGEX.test(value), {
      message: "validation.invalidEmail",
    })
    .optional()
    .default(""),
  jobTitle: z
    .string()
    .trim()
    .max(120, "validation.jobTitleTooLong")
    .optional()
    .default(""),
  notes: z
    .string()
    .trim()
    .max(4000, "validation.notesTooLong")
    .optional()
    .default(""),
});

export type ContactFormValues = z.input<typeof contactSchema>;
export type ContactParsedValues = z.output<typeof contactSchema>;
