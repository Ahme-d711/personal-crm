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
  ArrowRightLeft,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  CheckSquare,
  History,
  Mail,
  Pencil,
  Phone,
  Plus,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ActivityFormDialog } from "@/features/activities/components/activity-form-dialog";
import { ActivityTimeline } from "@/features/activities/components/activity-timeline";
import type { ActivityItem } from "@/features/activities/types/activity.types";
import { TaskFormDialog } from "@/features/tasks/components/task-form-dialog";
import { TaskList } from "@/features/tasks/components/task-list";
import type { TaskItem } from "@/features/tasks/types/task.types";
import { StageBadge } from "@/features/pipeline/components/stage-badge";
import { StageHistoryTimeline } from "@/features/pipeline/components/stage-history-timeline";
import { StageTransitionDialog } from "@/features/pipeline/components/stage-transition-dialog";
import type { ContactStageValue } from "@/features/pipeline/schemas/pipeline.schema";
import type { ServiceOption } from "@/features/services/types/service.types";
import { getDirection, type AppLocale } from "@/i18n/config";
import { formatDate, formatNumber } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import {
  archiveContactAction,
  restoreContactAction,
} from "../actions/contact.actions";
import type { ContactDetail } from "../types/contact.types";
import { ContactFormDialog } from "./contact-form-dialog";

const STEPPER_STAGES: readonly ContactStageValue[] = [
  "LEAD",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "CLIENT",
];

interface ContactDetailViewProps {
  contact: ContactDetail;
  services: ServiceOption[];
}

export function ContactDetailView({ contact, services }: ContactDetailViewProps) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const t = useTranslations("contacts");
  const tPipeline = useTranslations("pipeline");
  const tActivities = useTranslations("activities");
  const tTasks = useTranslations("tasks");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const [editContactOpen, setEditContactOpen] = React.useState(false);
  const [stageDialogOpen, setStageDialogOpen] = React.useState(false);
  const [targetStage, setTargetStage] = React.useState<ContactStageValue | undefined>(
    undefined
  );
  const [archiveOpen, setArchiveOpen] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);

  const [activityDialogOpen, setActivityDialogOpen] = React.useState(false);
  const [editingActivity, setEditingActivity] = React.useState<ActivityItem | null>(null);

  const [taskDialogOpen, setTaskDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<TaskItem | null>(null);

  const isArchived = Boolean(contact.archivedAt);
  const BackIcon = dir === "rtl" ? ArrowRight : ArrowLeft;
  const currentStepIndex = STEPPER_STAGES.indexOf(contact.stage);

  const singleContactOption = React.useMemo(
    () => [{ id: contact.id, fullName: contact.fullName, company: contact.company }],
    [contact.id, contact.fullName, contact.company]
  );

  function openStageDialog(preselected?: ContactStageValue) {
    setTargetStage(preselected);
    setStageDialogOpen(true);
  }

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
      <div className="flex items-center justify-between gap-2">
        <Button
          render={<Link href="/contacts" />}
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <BackIcon className="size-4" />
          <span>{tCommon("back")}</span>
        </Button>

        <div className="flex items-center gap-1.5">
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
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setArchiveOpen(true)}
            >
              <Archive className="size-3.5" />
              <span>{tCommon("archive")}</span>
            </Button>
          )}
        </div>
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

      {/* Modern Hero Card + Interactive Pipeline Stepper */}
      <Card className="overflow-hidden py-0">
        <div className="bg-gradient-to-b from-muted/50 to-card p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="size-16 border-2 border-border shadow-xs">
                <AvatarFallback className="bg-muted text-lg font-semibold text-foreground">
                  {getInitials(contact.fullName)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    {contact.fullName}
                  </h1>
                  <StageBadge stage={contact.stage} />
                  {isArchived ? (
                    <Badge variant="secondary">{t("archivedTab")}</Badge>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {contact.company ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/60 px-2.5 py-1 text-foreground">
                      <Building2 className="size-3.5 text-muted-foreground" />
                      <span>{contact.company}</span>
                    </span>
                  ) : null}
                  {contact.jobTitle ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/60 px-2.5 py-1">
                      <Briefcase className="size-3.5" />
                      <span>{contact.jobTitle}</span>
                    </span>
                  ) : null}
                  {contact.phone ? (
                    <a
                      href={`tel:${contact.phone}`}
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/60 px-2.5 py-1 transition-colors hover:border-foreground/30 hover:text-foreground"
                    >
                      <Phone className="size-3.5" />
                      <span>{contact.phone}</span>
                    </a>
                  ) : null}
                  {contact.email ? (
                    <a
                      href={`mailto:${contact.email}`}
                      dir="ltr"
                      className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-background/60 px-2.5 py-1 transition-colors hover:border-foreground/30 hover:text-foreground"
                    >
                      <Mail className="size-3.5" />
                      <span>{contact.email}</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                className="gap-1.5"
                onClick={() => openStageDialog()}
              >
                <ArrowRightLeft className="size-3.5" />
                <span>{tPipeline("changeStage")}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setActivityDialogOpen(true)}
              >
                <Plus className="size-3.5" />
                <span>{t("details.logActivity")}</span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setTaskDialogOpen(true)}
              >
                <CheckSquare className="size-3.5" />
                <span>{t("details.addTask")}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Interactive Pipeline Journey Bar */}
        <div className="border-t border-border bg-muted/20 px-6 py-3.5">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {STEPPER_STAGES.map((stage, index) => {
              const isCompleted = currentStepIndex > index;
              const isCurrent = contact.stage === stage;
              return (
                <button
                  key={stage}
                  type="button"
                  onClick={() => openStageDialog(stage)}
                  className={cn(
                    "group flex items-center gap-2 rounded-lg border px-3 py-2 text-start text-xs transition-all",
                    isCurrent
                      ? "border-foreground/30 bg-card font-semibold text-foreground shadow-2xs"
                      : isCompleted
                        ? "border-status-success/30 bg-status-success/10 text-foreground hover:border-status-success/50"
                        : "border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-card/60 hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold",
                      isCurrent
                        ? "bg-primary text-primary-foreground"
                        : isCompleted
                          ? "bg-status-success text-status-success-foreground"
                          : "border border-border bg-muted text-muted-foreground"
                    )}
                  >
                    {isCompleted ? (
                      <Check className="size-3" />
                    ) : (
                      formatNumber(index + 1, locale)
                    )}
                  </span>
                  <span className="truncate">{tPipeline(`stages.${stage}`)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Main 2-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Column (2/3): Focused Tabbed Workspace */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="activities" className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="activities" className="gap-1.5">
                  <Activity className="size-3.5" />
                  <span>{t("details.activities")}</span>
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                    {formatNumber(contact.activities.length, locale)}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="tasks" className="gap-1.5">
                  <CheckSquare className="size-3.5" />
                  <span>{t("details.tasks")}</span>
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                    {formatNumber(contact.tasks.length, locale)}
                  </Badge>
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-1.5">
                  <History className="size-3.5" />
                  <span>{tPipeline("stageHistory")}</span>
                  <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                    {formatNumber(contact.stageHistory.length, locale)}
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="activities" className="mt-0">
              {contact.activities.length === 0 ? (
                <EmptyState
                  icon={<Activity className="size-5" />}
                  title={tActivities("empty.title")}
                  description={tActivities("empty.description")}
                  action={
                    <Button
                      size="sm"
                      onClick={() => setActivityDialogOpen(true)}
                      className="gap-1.5"
                    >
                      <Plus className="size-3.5" />
                      <span>{t("details.logActivity")}</span>
                    </Button>
                  }
                />
              ) : (
                <ActivityTimeline
                  activities={contact.activities}
                  showContact={false}
                  onEdit={(activity) => setEditingActivity(activity)}
                  onDeleted={() => router.refresh()}
                />
              )}
            </TabsContent>

            <TabsContent value="tasks" className="mt-0">
              {contact.tasks.length === 0 ? (
                <EmptyState
                  icon={<CheckSquare className="size-5" />}
                  title={tTasks("empty.title")}
                  description={tTasks("empty.description")}
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setTaskDialogOpen(true)}
                      className="gap-1.5"
                    >
                      <Plus className="size-3.5" />
                      <span>{t("details.addTask")}</span>
                    </Button>
                  }
                />
              ) : (
                <TaskList
                  tasks={contact.tasks}
                  showContact={false}
                  onEdit={(task) => setEditingTask(task)}
                  onMutated={() => router.refresh()}
                />
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              <StageHistoryTimeline history={contact.stageHistory} />
            </TabsContent>
          </Tabs>
        </div>

        {/* Side Column (1/3): Services, Metadata, Notes */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Briefcase className="size-4 text-muted-foreground" />
                <span>{tPipeline("enrolledServices")}</span>
              </CardTitle>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => openStageDialog()}
              >
                <Plus className="size-3.5" />
              </Button>
            </CardHeader>
            <CardContent>
              {contact.services.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  {tPipeline("noEnrolledServices")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {contact.services.map((cs) => (
                    <li
                      key={cs.id}
                      className="rounded-lg border border-border bg-muted/25 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {cs.serviceName}
                        </span>
                        <StageBadge stage={cs.stage} />
                      </div>
                      {cs.value !== null || cs.convertedAt ? (
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2 text-xs text-muted-foreground">
                          {cs.convertedAt ? (
                            <span>
                              {tPipeline("convertedOn", {
                                date: formatDate(cs.convertedAt, locale, "PP"),
                              })}
                            </span>
                          ) : (
                            <span />
                          )}
                          {cs.value !== null ? (
                            <span dir="ltr" className="font-semibold text-foreground">
                              {formatNumber(cs.value, locale)}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <StickyNote className="size-4 text-muted-foreground" />
                <span>{t("details.notes")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                {contact.notes || t("details.noNotes")}
              </p>
              <Separator />
              <div className="space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" />
                    {tCommon("createdAt")}
                  </span>
                  <span className="text-foreground">
                    {formatDate(contact.createdAt, locale, "PP")}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-3.5" />
                    {tCommon("updatedAt")}
                  </span>
                  <span className="text-foreground">
                    {formatDate(contact.updatedAt, locale, "PP")}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialogs */}
      <ContactFormDialog
        open={editContactOpen}
        onOpenChange={setEditContactOpen}
        services={services}
        contact={{
          ...contact,
          primaryServiceId: contact.services[0]?.serviceId ?? null,
        }}
        onSuccess={() => router.refresh()}
      />

      <StageTransitionDialog
        open={stageDialogOpen}
        onOpenChange={setStageDialogOpen}
        contact={{
          id: contact.id,
          fullName: contact.fullName,
          stage: contact.stage,
        }}
        services={services}
        defaultServiceId={contact.services[0]?.serviceId}
        defaultStage={targetStage}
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
