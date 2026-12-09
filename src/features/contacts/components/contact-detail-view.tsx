"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  CalendarDays,
  CheckSquare,
  Mail,
  Pencil,
  Phone,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ActivityFormDialog } from "@/features/activities/components/activity-form-dialog";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";
import type { ActivityItem } from "@/features/activities/types/activity.types";
import { TaskFormDialog } from "@/features/tasks/components/task-form-dialog";
import { TaskList } from "@/features/tasks/components/task-list";
import type { TaskItem } from "@/features/tasks/types/task.types";
import { getDirection, type AppLocale } from "@/i18n/config";
import { formatDate, formatNumber } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import {
  archiveContactAction,
  restoreContactAction,
} from "../actions/contact.actions";
import type { ContactDetail } from "../types/contact.types";
import { ContactFormDialog } from "./contact-form-dialog";

interface ContactDetailViewProps {
  contact: ContactDetail;
}

export function ContactDetailView({ contact }: ContactDetailViewProps) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const t = useTranslations("contacts");
  const tActivities = useTranslations("activities");
  const tTasks = useTranslations("tasks");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const [editContactOpen, setEditContactOpen] = React.useState(false);
  const [archiveOpen, setArchiveOpen] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);

  const [activityDialogOpen, setActivityDialogOpen] = React.useState(false);
  const [editingActivity, setEditingActivity] = React.useState<ActivityItem | null>(null);

  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);

  const isArchived = Boolean(contact.archivedAt);
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;

  const singleContactOption = React.useMemo(
    () => [{ id: contact.id, fullName: contact.fullName, company: contact.company }],
    [contact.id, contact.fullName, contact.company]
  );

  async function handleArchive() {
    const result = await archiveContactAction(contact.id);
    if (!result.ok) {
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.archived"));
    router.refresh();
  }

  async function handleRestore() {
    if (restoring) return;
    setRestoring(true);
    try {
      const result = await restoreContactAction(contact.id);
      if (!result.ok) {
        toast.error(tRoot(result.error));
        return;
      }
      toast.success(t("toast.restored"));
      router.refresh();
    } finally {
      setRestoring(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Button
          render={<Link href="/contacts" />}
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground"
        >
          <BackIcon className="size-4" />
          <span>{tCommon("back")}</span>
        </Button>
      </div>

      {isArchived ? (
        <div className="flex flex-col gap-3 rounded-xl border border-status-warning/40 bg-status-warning/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-foreground">{t("details.archivedBanner")}</p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={restoring}
            onClick={handleRestore}
            className="shrink-0 gap-1.5"
          >
            <ArchiveRestore className="size-4" />
            <span>{restoring ? tCommon("restoring") : tCommon("restore")}</span>
          </Button>
        </div>
      ) : null}

      {/* Profile Header */}
      <Card>
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 border border-border">
              <AvatarFallback className="bg-primary/10 text-lg font-semibold text-primary">
                {getInitials(contact.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {contact.fullName}
                </h1>
                {isArchived ? <Badge variant="secondary">{t("archivedTab")}</Badge> : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {[contact.jobTitle, contact.company].filter(Boolean).join(" • ") || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() => setEditContactOpen(true)}
            >
              <Pencil className="size-3.5" />
              <span>{tCommon("edit")}</span>
            </Button>
            {isArchived ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={restoring}
                className="gap-1.5"
                onClick={handleRestore}
              >
                <ArchiveRestore className="size-3.5" />
                <span>{tCommon("restore")}</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="gap-1.5"
                onClick={() => setArchiveOpen(true)}
              >
                <Archive className="size-3.5" />
                <span>{tCommon("archive")}</span>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left / Start Column: Info & Notes */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("details.contactInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-muted-foreground" />
                <span dir="ltr" className="text-foreground">
                  {contact.phone || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-muted-foreground" />
                <span dir="ltr" className="truncate text-foreground">
                  {contact.email || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{contact.company || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{contact.jobTitle || "—"}</span>
              </div>

              <Separator className="my-2" />

              <div className="space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-3.5" />
                  <span>
                    {tCommon("createdAt")}: {formatDate(contact.createdAt, locale, "PP")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays className="size-3.5" />
                  <span>
                    {tCommon("updatedAt")}: {formatDate(contact.updatedAt, locale, "PP")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("details.notes")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {contact.notes || t("details.noNotes")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Right / End 2 Columns: Tasks & Activities */}
        <div className="space-y-6 lg:col-span-2">
          {/* Related Tasks */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="size-4 text-primary" />
                <span>{t("details.tasks")}</span>
                <Badge variant="secondary">
                  {formatNumber(contact.tasks.length, locale)}
                </Badge>
              </CardTitle>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setTaskDialogOpen(true)}
              >
                <Plus className="size-3.5" />
                <span>{t("details.addTask")}</span>
              </Button>
            </CardHeader>
            <CardContent>
              {contact.tasks.length === 0 ? (
                <EmptyState
                  icon={<CheckSquare className="size-5" />}
                  title={tTasks("empty.title")}
                  description={tTasks("empty.description")}
                  className="py-8"
                />
              ) : (
                <TaskList
                  tasks={contact.tasks}
                  showContact={false}
                  onEdit={(task) => setEditingTask(task)}
                  onMutated={() => router.refresh()}
                />
              )}
            </CardContent>
          </Card>

          {/* Activity Timeline */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="size-4 text-primary" />
                <span>{t("details.activities")}</span>
                <Badge variant="secondary">
                  {formatNumber(contact.activities.length, locale)}
                </Badge>
              </CardTitle>
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() => setActivityDialogOpen(true)}
              >
                <Plus className="size-3.5" />
                <span>{t("details.logActivity")}</span>
              </Button>
            </CardHeader>
            <CardContent>
              {contact.activities.length === 0 ? (
                <EmptyState
                  icon={<Activity className="size-5" />}
                  title={tActivities("empty.title")}
                  description={tActivities("empty.description")}
                  className="py-8"
                />
              ) : (
                <ActivityTimeline
                  activities={contact.activities}
                  showContact={false}
                  onEdit={(activity) => setEditingActivity(activity)}
                  onDeleted={() => router.refresh()}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <ContactFormDialog
        open={editContactOpen}
        onOpenChange={setEditContactOpen}
        contact={contact}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        title={t("archiveDialog.title")}
        description={t("archiveDialog.description", { name: contact.fullName })}
        confirmLabel={t("archiveDialog.confirm")}
        cancelLabel={tCommon("cancel")}
        loadingLabel={tCommon("archiving")}
        onConfirm={handleArchive}
      />

      <ActivityFormDialog
        open={activityDialogOpen}
        onOpenChange={setActivityDialogOpen}
        contacts={singleContactOption}
        defaultContactId={contact.id}
        lockContact
        onSuccess={() => router.refresh()}
      />

      <ActivityFormDialog
        open={Boolean(editingActivity)}
        onOpenChange={(open) => !open && setEditingActivity(null)}
        contacts={singleContactOption}
        activity={editingActivity}
        lockContact
        onSuccess={() => router.refresh()}
      />

      <TaskFormDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        contacts={singleContactOption}
        defaultContactId={contact.id}
        lockContact
        onSuccess={() => router.refresh()}
      />

      <TaskFormDialog
        open={Boolean(editingTask)}
        onOpenChange={(open) => !open && setEditingTask(null)}
        contacts={singleContactOption}
        task={editingTask}
        lockContact
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
