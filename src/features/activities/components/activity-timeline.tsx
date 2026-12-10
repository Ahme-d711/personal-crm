"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  StickyNote,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { ActivityType } from "@/generated/prisma/client";
import type { AppLocale } from "@/i18n/config";
import { formatDate, formatRelativeDate } from "@/lib/utils/date";
import { cn } from "@/lib/utils";
import { deleteActivityAction } from "../actions/activity.actions";
import type { ActivityItem } from "../types/activity.types";

const ACTIVITY_ICONS: Record<
  ActivityType,
  React.ComponentType<{ className?: string }>
> = {
  CALL: Phone,
  MEETING: Calendar,
  VISIT: MapPin,
  EMAIL: Mail,
  NOTE: StickyNote,
  OTHER: Sparkles,
};

const ACTIVITY_ICON_STYLES: Record<ActivityType, string> = {
  CALL: "border-status-info/30 bg-status-info/15 text-status-info",
  MEETING: "border-status-warning/35 bg-status-warning/15 text-status-warning",
  VISIT: "border-status-success/35 bg-status-success/15 text-status-success",
  EMAIL: "border-status-info/30 bg-status-info/10 text-status-info",
  NOTE: "border-border bg-muted text-muted-foreground",
  OTHER: "border-border bg-muted text-foreground",
};

interface ActivityTimelineProps {
  activities: ActivityItem[];
  showContact?: boolean;
  onEdit: (activity: ActivityItem) => void;
  onDeleted?: () => void;
}

export function ActivityTimeline({
  activities,
  showContact = true,
  onEdit,
  onDeleted,
}: ActivityTimelineProps) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("activities");
  const tContacts = useTranslations("contacts");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();
  const [deletingActivity, setDeletingActivity] = React.useState<ActivityItem | null>(null);

  const groupedByDay = React.useMemo(() => {
    const groups: { dayLabel: string; items: ActivityItem[] }[] = [];
    const lookup = new Map<string, { dayLabel: string; items: ActivityItem[] }>();
    for (const item of activities) {
      const label = formatDate(item.occurredAt, locale, "PPP");
      let group = lookup.get(label);
      if (!group) {
        group = { dayLabel: label, items: [] };
        lookup.set(label, group);
        groups.push(group);
      }
      group.items.push(item);
    }
    return groups;
  }, [activities, locale]);

  async function handleDelete() {
    if (!deletingActivity) return;
    const result = await deleteActivityAction(deletingActivity.id);
    if (!result.ok) {
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.deleted"));
    onDeleted?.();
  }

  return (
    <>
      <div className="space-y-6">
        {groupedByDay.map((group) => (
          <section key={group.dayLabel} className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {group.dayLabel}
              </span>
              <span className="h-px flex-1 bg-border/70" />
            </div>

            <div
              className={cn(
                "grid gap-3.5",
                showContact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"
              )}
            >
              {group.items.map((activity) => {
                const Icon = ACTIVITY_ICONS[activity.type] ?? Sparkles;
                return (
                  <article
                    key={activity.id}
                    className="group flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 transition-all hover:border-foreground/20 hover:bg-card/90"
                  >
                    <div className="space-y-3">
                      {/* Header Row */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                              ACTIVITY_ICON_STYLES[activity.type]
                            )}
                          >
                            <Icon className="size-3.5" />
                          </span>
                          <Badge variant="secondary" className="text-[11px] font-medium">
                            {t(`types.${activity.type}`)}
                          </Badge>
                        </div>

                        <div className="flex items-center gap-0.5 opacity-75 transition-opacity group-hover:opacity-100">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={tCommon("edit")}
                            onClick={() => onEdit(activity)}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={tCommon("delete")}
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => setDeletingActivity(activity)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold leading-snug text-foreground">
                          {activity.title}
                        </h3>
                        {activity.description ? (
                          <p className="line-clamp-3 whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                            {activity.description}
                          </p>
                        ) : null}
                      </div>

                      {/* Outcome & Next Step */}
                      {activity.outcome || activity.nextStep ? (
                        <div className="space-y-1.5">
                          {activity.outcome ? (
                            <div className="flex items-start gap-2 rounded-lg border border-status-success/25 bg-status-success/[0.06] px-2.5 py-1.5 text-xs">
                              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-status-success" />
                              <span className="line-clamp-2 text-muted-foreground">
                                <strong className="font-medium text-foreground">
                                  {t("fields.outcome")}:{" "}
                                </strong>
                                {activity.outcome}
                              </span>
                            </div>
                          ) : null}

                          {activity.nextStep ? (
                            <div className="flex items-start gap-2 rounded-lg border border-status-info/25 bg-status-info/[0.06] px-2.5 py-1.5 text-xs">
                              <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-status-info" />
                              <span className="line-clamp-2 text-muted-foreground">
                                <strong className="font-medium text-foreground">
                                  {t("fields.nextStep")}:{" "}
                                </strong>
                                {activity.nextStep}
                                {activity.nextStepDate
                                  ? ` (${formatDate(activity.nextStepDate, locale, "PP")})`
                                  : ""}
                              </span>
                            </div>
                          ) : null}
                        </div>
                      ) : null}
                    </div>

                    {/* Footer Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3" />
                        <span>{formatDate(activity.occurredAt, locale, "p")}</span>
                        <span aria-hidden="true">•</span>
                        <span>{formatRelativeDate(activity.occurredAt, locale)}</span>
                      </span>

                      {showContact ? (
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/contacts/${activity.contact.id}`}
                            className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 font-medium text-foreground transition-colors hover:border-foreground/30"
                          >
                            <User className="size-3 text-muted-foreground" />
                            <span className="max-w-28 truncate">
                              {activity.contact.fullName}
                            </span>
                          </Link>
                          {activity.contact.archivedAt ? (
                            <Badge variant="outline" className="text-[10px]">
                              {tContacts("archivedTab")}
                            </Badge>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deletingActivity)}
        onOpenChange={(open) => !open && setDeletingActivity(null)}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description", {
          title: deletingActivity?.title ?? "",
        })}
        confirmLabel={t("deleteDialog.confirm")}
        cancelLabel={tCommon("cancel")}
        loadingLabel={tCommon("deleting")}
        onConfirm={handleDelete}
      />
    </>
  );
}
