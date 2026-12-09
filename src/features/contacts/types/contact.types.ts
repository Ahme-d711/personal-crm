import type { ActivityType, TaskPriority, TaskStatus } from "@/generated/prisma/client";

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

export interface ContactDetail {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  jobTitle: string | null;
  notes: string | null;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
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
