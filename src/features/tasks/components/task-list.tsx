"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  AlertCircle,
  CalendarDays,
  Pencil,
  RotateCcw,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { TaskPriority, TaskStatus } from "@/generated/prisma/client";
import type { AppLocale } from "@/i18n/config";
import { formatDate, isTaskOverdue } from "@/lib/utils/date";
import { cn } from "@/lib/utils";
import {
  deleteTaskAction,
  toggleTaskCompletionAction,
} from "../actions/task.actions";
import type { TaskItem } from "../types/task.types";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  HIGH: "border-destructive/30 bg-destructive/10 text-destructive",
  MEDIUM: "border-status-warning/30 bg-status-warning/15 text-status-warning",
  LOW: "border-border bg-muted text-muted-foreground",
};

const STATUS_STYLES: Record<TaskStatus, string> = {
  TODO: "border-border bg-secondary text-secondary-foreground",
  IN_PROGRESS: "border-status-info/30 bg-status-info/15 text-status-info",
  COMPLETED: "border-status-success/30 bg-status-success/15 text-status-success",
};

interface TaskListProps {
  tasks: TaskItem[];
  showContact?: boolean;
  onEdit: (task: TaskItem) => void;
  onMutated?: () => void;
}

export function TaskList({
  tasks,
  showContact = true,
  onEdit,
  onMutated,
}: TaskListProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("tasks");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();
  const [togglingId, setTogglingId] = React.useState<string | null>(null);
  const [deletingTask, setDeletingTask] = React.useState<TaskItem | null>(null);

  async function handleToggle(task: TaskItem) {
    if (togglingId) return;
    const nextComplete = task.status !== "COMPLETED";
    setTogglingId(task.id);
    try {
      const result = await toggleTaskCompletionAction(task.id, nextComplete);
      if (!result.ok) {
        toast.error(tRoot(result.error));
        return;
      }
      toast.success(nextComplete ? t("toast.completed") : t("toast.reopened"));
      onMutated?.();
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete() {
    if (!deletingTask) return;
    const result = await deleteTaskAction(deletingTask.id);
    if (!result.ok) {
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.deleted"));
    onMutated?.();
  }

  return (
    <>
      <div className="space-y-2.5">
        {tasks.map((task) => {
          const isCompleted = task.status === "COMPLETED";
          const overdue = isTaskOverdue({ status: task.status, dueDate: task.dueDate });
          const isBusy = togglingId === task.id;

          return (
            <div
              key={task.id}
              className={cn(
                "flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors sm:flex-row sm:items-start sm:justify-between",
                overdue
                  ? "border-destructive/40 bg-destructive/[0.03]"
                  : "border-border hover:border-foreground/15",
                isCompleted && "opacity-75"
              )}
            >
              <div className="flex min-w-0 items-start gap-3">
                <Checkbox
                  checked={isCompleted}
                  disabled={isBusy}
                  aria-label={isCompleted ? t("actions.reopen") : t("actions.complete")}
                  onCheckedChange={() => handleToggle(task)}
                  className="mt-0.5"
                />

                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p
                      className={cn(
                        "text-sm font-semibold text-foreground",
                        isCompleted && "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </p>
                    {overdue ? (
                      <Badge
                        variant="destructive"
                        className="gap-1 text-[11px]"
                      >
                        <AlertCircle className="size-3" />
                        {t("badges.overdue")}
                      </Badge>
                    ) : null}
                  </div>

                  {task.description ? (
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                    <Badge
                      variant="outline"
                      className={cn("font-medium", STATUS_STYLES[task.status])}
                    >
                      {t(`statuses.${task.status}`)}
                    </Badge>

                    <Badge
                      variant="outline"
                      className={cn("font-medium", PRIORITY_STYLES[task.priority])}
                    >
                      {t(`priorities.${task.priority}`)}
                    </Badge>

                    {task.dueDate ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1",
                          overdue ? "font-medium text-destructive" : "text-muted-foreground"
                        )}
                      >
                        <CalendarDays className="size-3.5" />
                        <span>{formatDate(task.dueDate, locale, "PP")}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">{t("badges.noDueDate")}</span>
                    )}

                    {showContact && task.contact ? (
                      <Link
                        href={`/contacts/${task.contact.id}`}
                        className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary hover:underline"
                      >
                        <User className="size-3.5" />
                        <span>{task.contact.fullName}</span>
                      </Link>
                    ) : null}

                    {isCompleted && task.completedAt ? (
                      <span className="text-muted-foreground">
                        {t("badges.completedOn", {
                          date: formatDate(task.completedAt, locale, "PP"),
                        })}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1 self-end sm:self-start">
                {isCompleted ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={isBusy}
                    aria-label={t("actions.reopen")}
                    onClick={() => handleToggle(task)}
                  >
                    <RotateCcw className="size-3.5" />
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={tCommon("edit")}
                  onClick={() => onEdit(task)}
                >
                  <Pencil className="size-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={tCommon("delete")}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setDeletingTask(task)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deletingTask)}
        onOpenChange={(open) => !open && setDeletingTask(null)}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description", {
          title: deletingTask?.title ?? "",
        })}
        confirmLabel={t("deleteDialog.confirm")}
        cancelLabel={tCommon("cancel")}
        loadingLabel={tCommon("deleting")}
        onConfirm={handleDelete}
      />
    </>
  );
}
