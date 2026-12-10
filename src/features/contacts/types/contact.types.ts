import type {
  ActivityType,
  ContactStage,
  TaskPriority,
  TaskStatus,
} from "@/generated/prisma/client";

export interface ContactOption {
  id: string;
  fullName: string;
  company: string | null;
}

export interface ContactListItem {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  jobTitle: string | null;
  notes: string | null;
  stage: ContactStage;
  primaryServiceId: string | null;
  primaryServiceName: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count: {
    activities: number;
    tasks: number;
  };
}

export interface ContactDetailActivity {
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
  };
}

export interface ContactDetailTask {
  id: string;
  contactId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  contact: {
    id: string;
    fullName: string;
  } | null;
}

export interface ContactEnrolledService {
  id: string;
  serviceId: string;
  serviceName: string;
  stage: ContactStage;
  value: number | null;
  notes: string | null;
  startedAt: string;
  convertedAt: string | null;
}

export interface ContactStageHistoryEntry {
  id: string;
  fromStage: ContactStage | null;
  toStage: ContactStage;
  note: string | null;
  changedAt: string;
  service: {
    id: string;
    name: string;
  } | null;
}

export interface ContactDetail {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  jobTitle: string | null;
  notes: string | null;
  stage: ContactStage;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  services: ContactEnrolledService[];
  stageHistory: ContactStageHistoryEntry[];
  activities: ContactDetailActivity[];
  tasks: ContactDetailTask[];
}

export interface ContactsFilterParams {
  search?: string;
  company?: string;
  status?: "active" | "archived";
  page?: number;
  pageSize?: number;
}

export interface PaginatedContacts {
  items: ContactListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  companies: string[];
}
