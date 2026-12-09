import { getActiveContactOptions } from "@/features/contacts/queries/contact.queries";
import { getTasks } from "@/features/tasks/queries/task.queries";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "@/features/tasks/schemas/task.schema";
import type { TaskDueFilter, TaskViewTab } from "@/features/tasks/types/task.types";
import { TasksView } from "@/features/tasks/components/tasks-view";

const VALID_VIEWS: readonly TaskViewTab[] = ["all", "overdue", "upcoming", "completed"];
const VALID_DUE: readonly TaskDueFilter[] = [
  "all",
  "overdue",
  "upcoming",
  "today",
  "noDueDate",
];

interface TasksPageProps {
  searchParams: Promise<{
    view?: string;
    status?: string;
    priority?: string;
    due?: string;
  }>;
}

export default async function TasksPage({ searchParams }: TasksPageProps) {
  const params = await searchParams;

  const view: TaskViewTab =
    params.view && (VALID_VIEWS as readonly string[]).includes(params.view)
      ? (params.view as TaskViewTab)
      : "all";

  const status: TaskStatusValue | "ALL" =
    params.status && (TASK_STATUSES as readonly string[]).includes(params.status)
      ? (params.status as TaskStatusValue)
      : "ALL";

  const priority: TaskPriorityValue | "ALL" =
    params.priority && (TASK_PRIORITIES as readonly string[]).includes(params.priority)
      ? (params.priority as TaskPriorityValue)
      : "ALL";

  const due: TaskDueFilter =
    params.due && (VALID_DUE as readonly string[]).includes(params.due)
      ? (params.due as TaskDueFilter)
      : "all";

  const [tasks, contacts] = await Promise.all([
    getTasks({ view, status, priority, due }),
    getActiveContactOptions(),
  ]);

  return (
    <TasksView
      tasks={tasks}
      contacts={contacts}
      initialView={view}
      initialStatus={status}
      initialPriority={priority}
      initialDue={due}
    />
  );
}
