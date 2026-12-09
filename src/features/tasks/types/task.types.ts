import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";

export interface TaskItem {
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

export type TaskDueFilter = "all" | "overdue" | "upcoming" | "today" | "noDueDate";
export type TaskViewTab = "all" | "overdue" | "upcoming" | "completed";

export interface TasksFilterParams {
  view?: TaskViewTab;
  status?: TaskStatus | "ALL";
  priority?: TaskPriority | "ALL";
  due?: TaskDueFilter;
  contactId?: string;
}
