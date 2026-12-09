import { isTaskOverdue, isTaskUpcoming, type TaskDateCheckInput } from "@/lib/utils/date";

export interface DashboardMetrics {
  activeContacts: number;
  totalActivities: number;
  pendingTasks: number;
  overdueTasks: number;
  upcomingFollowUps: number;
}

export interface DashboardCalculationInput {
  activeContactsCount: number;
  totalActivitiesCount: number;
  tasks: TaskDateCheckInput[];
  referenceDate?: Date;
}

export function computeDashboardMetrics({
  activeContactsCount,
  totalActivitiesCount,
  tasks,
  referenceDate = new Date(),
}: DashboardCalculationInput): DashboardMetrics {
  let pendingTasks = 0;
  let overdueTasks = 0;
  let upcomingFollowUps = 0;

  for (const task of tasks) {
    if (task.status !== "COMPLETED") {
      pendingTasks += 1;
    }
    if (isTaskOverdue(task, referenceDate)) {
      overdueTasks += 1;
    }
    if (isTaskUpcoming(task, referenceDate, 7)) {
      upcomingFollowUps += 1;
    }
  }

  return {
    activeContacts: activeContactsCount,
    totalActivities: totalActivitiesCount,
    pendingTasks,
    overdueTasks,
    upcomingFollowUps,
  };
}
