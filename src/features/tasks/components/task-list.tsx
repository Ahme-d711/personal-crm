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

const PRIORITY_TOP_BAR: Record<TaskPriority, string> = {
  HIGH: "bg-destructive",
  MEDIUM: "bg-status-warning",
  LOW: "bg-muted-foreground/35",
};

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
      <div
        className={cn(
          "grid gap-3.5",
          showContact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
        )}
      >
        {tasks.map((task) => {
          const isCompleted = task.status === "COMPLETED";
          const overdue = isTaskOverdue({ status: task.status, dueDate: task.dueDate });
          const isBusy = togglingId === task.id;

          return (
            <article
              key={task.id}
              className={cn(
                "group relative flex flex-col justify-between gap-3 overflow-hidden rounded-xl border bg-card p-4 transition-all hover:border-foreground/20",
                overdue ? "border-destructive/40 bg-destructive/[0.03]" : "border-border",
                isCompleted && "opacity-75"
              )}
            >
              {/* Slim Top Priority Accent */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-0 top-0 h-0.5",
                  isCompleted ? "bg-status-success/60" : PRIORITY_TOP_BAR[task.priority]
                )}
              />

              <div className="space-y-3">
                {/* Top Row: Checkbox + Badges + Actions */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Checkbox
                      checked={isCompleted}
                      disabled={isBusy}
                      aria-label={isCompleted ? t("actions.reopen") : t("actions.complete")}
                      onCheckedChange={() => handleToggle(task)}
                    />
                    <Badge
                      variant="outline"
                      className={cn(
                        "h-5 text-[11px] font-medium",
                        PRIORITY_STYLES[task.priority]
                      )}
                    >
                      {t(`priorities.${task.priority}`)}
                    </Badge>
                    {overdue ? (
                      <Badge variant="destructive" className="h-5 gap-1 text-[10px]">
                        <AlertCircle className="size-3" />
                        {t("badges.overdue")}
                      </Badge>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5 opacity-75 transition-opacity group-hover:opacity-100">
                    {isCompleted ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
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
                      size="icon-xs"
                      aria-label={tCommon("edit")}
                      onClick={() => onEdit(task)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={tCommon("delete")}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeletingTask(task)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="space-y-1">
                  <h3
                    className={cn(
                      "text-sm font-semibold leading-snug text-foreground",
                      isCompleted && "line-through text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </h3>
                  {task.description ? (
                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {task.description}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Footer Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={cn("h-5 text-[11px] font-medium", STATUS_STYLES[task.status])}
                  >
                    {t(`statuses.${task.status}`)}
                  </Badge>

                  {task.dueDate ? (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5",
                        overdue
                          ? "border-destructive/30 bg-destructive/10 font-medium text-destructive"
                          : "border-border/70 bg-muted/40 text-muted-foreground"
                      )}
                    >
                      <CalendarDays className="size-3" />
                      <span>{formatDate(task.dueDate, locale, "PP")}</span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground">{t("badges.noDueDate")}</span>
                  )}
                </div>

                {showContact && task.contact ? (
                  <Link
                    href={`/contacts/${task.contact.id}`}
                    className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 font-medium text-foreground transition-colors hover:border-foreground/30"
                  >
                    <User className="size-3 text-muted-foreground" />
                    <span className="max-w-28 truncate">{task.contact.fullName}</span>
                  </Link>
                ) : null}
              </div>
            </article>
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
