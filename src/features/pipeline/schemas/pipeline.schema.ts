import { z } from "zod";

export const CONTACT_STAGES = [
  "LEAD",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "CLIENT",
  "LOST",
] as const;

export type ContactStageValue = (typeof CONTACT_STAGES)[number];

export const stageTransitionSchema = z
  .object({
    contactId: z.string().trim().min(1, "validation.contactRequired"),
    toStage: z.enum(CONTACT_STAGES, {
      message: "validation.invalidStage",
    }),
    serviceId: z.string().trim().optional().default(""),
    value: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || (!Number.isNaN(Number(val)) && Number(val) >= 0),
        { message: "validation.invalidPrice" }
      )
      .optional()
      .default(""),
    note: z
      .string()
      .trim()
      .max(1000, "validation.notesTooLong")
      .optional()
      .default(""),
  })
  .refine(
    (data) => data.toStage !== "CLIENT" || data.serviceId.trim().length > 0,
    {
      message: "validation.serviceRequiredForClient",
      path: ["serviceId"],
    }
  );

export type StageTransitionFormValues = z.input<typeof stageTransitionSchema>;
