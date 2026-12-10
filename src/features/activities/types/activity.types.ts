import type { ActivityType } from "@/generated/prisma/client";

export interface ActivityItem {
  id: string;
  contactId: string;
  type: ActivityType;
  title: string;
  description: string | null;
  outcome: string | null;
  nextStep: string | null;
  nextStepDate: string | null;
  occurredAt: string;
  createdAt: string;
  contact: {
    id: string;
    fullName: string;
    company?: string | null;
    archivedAt?: string | null;
  };
}

export const ACTIVITY_DATE_RANGES = [
  "all",
  "day",
  "week",
  "month",
  "year",
  "custom",
] as const;

export type ActivityDateRange = (typeof ACTIVITY_DATE_RANGES)[number];

export interface ActivitiesFilterParams {
  type?: ActivityType | "ALL";
  contactId?: string;
  range?: ActivityDateRange;
  from?: string;
  to?: string;
}
