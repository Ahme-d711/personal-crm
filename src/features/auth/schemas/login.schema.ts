import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "validation.invalidEmail")
    .refine((value) => EMAIL_REGEX.test(value), {
      message: "validation.invalidEmail",
    }),
  password: z.string().min(1, "auth.validation.passwordRequired"),
});

export type LoginFormValues = z.input<typeof loginSchema>;
