import type { ActivityType } from "@/generated/prisma/client";

export interface ActivityItem {
  id: string;
  contactId: string;
  type: ActivityType;
  title: string;
  description: string | null;
  occurredAt: string;
  createdAt: string;
  contact: {
    id: string;
    fullName: string;
    company?: string | null;
    archivedAt?: string | null;
  };
}

export interface ActivitiesFilterParams {
  type?: ActivityType | "ALL";
  contactId?: string;
}
