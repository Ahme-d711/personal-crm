"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckSquare, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "../schemas/task.schema";
import type {
  TaskDueFilter,
  TaskItem,
  TaskViewTab,
} from "../types/task.types";
import { TaskFormDialog } from "./task-form-dialog";
import { TaskList } from "./task-list";

const ALL_VALUE = "ALL";
const DUE_OPTIONS: readonly TaskDueFilter[] = [
  "all",
  "overdue",
  "today",
  "upcoming",
  "noDueDate",
];

interface TasksViewProps {
  tasks: TaskItem[];
  contacts: ContactOption[];
  initialView: TaskViewTab;
  initialStatus: TaskStatusValue | "ALL";
  initialPriority: TaskPriorityValue | "ALL";
  initialDue: TaskDueFilter;
}

export function TasksView({
  tasks,
  contacts,
  initialView,
  initialStatus,
  initialPriority,
  initialDue,
}: TasksViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("tasks");
  const tCommon = useTranslations("common");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);

  const updateQuery = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === ALL_VALUE || value === "all") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const queryString = next.toString();
      router.replace(queryString ? `/tasks?${queryString}` : "/tasks");
    },
    [router, searchParams]
  );

  const hasFilters =
    initialView !== "all" ||
    initialStatus !== "ALL" ||
    initialPriority !== "ALL" ||
    initialDue !== "all";

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
            <Plus className="size-4" />
            <span>{t("addTask")}</span>
          </Button>
        }
      />

      {/* View Tabs & Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={initialView}
          onValueChange={(value) =>
            updateQuery({
              view: value === "all" ? null : value,
              status: null,
              due: null,
            })
          }
        >
          <TabsList>
            <TabsTrigger value="all">{t("views.all")}</TabsTrigger>
            <TabsTrigger value="overdue">{t("views.overdue")}</TabsTrigger>
            <TabsTrigger value="upcoming">{t("views.upcoming")}</TabsTrigger>
            <TabsTrigger value="completed">{t("views.completed")}</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          {initialView === "all" ? (
            <Select
              value={initialStatus}
              onValueChange={(value) =>
                updateQuery({ status: value && value !== ALL_VALUE ? value : null })
              }
            >
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue>
                  {initialStatus === "ALL"
                    ? t("allStatuses")
                    : t(`statuses.${initialStatus}`)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>{t("allStatuses")}</SelectItem>
                {TASK_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`statuses.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}

          <Select
            value={initialPriority}
            onValueChange={(value) =>
              updateQuery({ priority: value && value !== ALL_VALUE ? value : null })
            }
          >
            <SelectTrigger className="w-full sm:w-40">
              <SelectValue>
                {initialPriority === "ALL"
                  ? t("allPriorities")
                  : t(`priorities.${initialPriority}`)}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>{t("allPriorities")}</SelectItem>
              {TASK_PRIORITIES.map((priority) => (
                <SelectItem key={priority} value={priority}>
                  {t(`priorities.${priority}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {initialView === "all" ? (
            <Select
              value={initialDue}
              onValueChange={(value) =>
                updateQuery({ due: value && value !== "all" ? value : null })
              }
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue>{t(`dueFilters.${initialDue}`)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {DUE_OPTIONS.map((dueOption) => (
                  <SelectItem key={dueOption} value={dueOption}>
                    {t(`dueFilters.${dueOption}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}

          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5"
              onClick={() =>
                updateQuery({ view: null, status: null, priority: null, due: null })
              }
            >
              <X className="size-3.5" />
              <span>{tCommon("clearFilters")}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Tasks List or Empty State */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="size-5" />}
          title={hasFilters ? t("empty.filteredTitle") : t("empty.title")}
          description={
            hasFilters ? t("empty.filteredDescription") : t("empty.description")
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() =>
                  updateQuery({ view: null, status: null, priority: null, due: null })
                }
              >
                {tCommon("clearFilters")}
              </Button>
            ) : (
              <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
                <Plus className="size-4" />
                <span>{t("addTask")}</span>
              </Button>
            )
          }
        />
      ) : (
        <TaskList
          tasks={tasks}
          showContact
          onEdit={(task) => setEditingTask(task)}
          onMutated={() => router.refresh()}
        />
      )}

      {/* Dialogs */}
      <TaskFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        contacts={contacts}
        onSuccess={() => router.refresh()}
      />

      <TaskFormDialog
        open={Boolean(editingTask)}
        onOpenChange={(open) => !open && setEditingTask(null)}
        contacts={contacts}
        task={editingTask}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
