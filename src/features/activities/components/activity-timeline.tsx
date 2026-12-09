"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Calendar,
  Mail,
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
import { formatDateTime, formatRelativeDate } from "@/lib/utils/date";
import { deleteActivityAction } from "../actions/activity.actions";
import type { ActivityItem } from "../types/activity.types";

const ACTIVITY_ICONS: Record<
  ActivityType,
  React.ComponentType<{ className?: string }>
> = {
  CALL: Phone,
  MEETING: Calendar,
  EMAIL: Mail,
  NOTE: StickyNote,
  OTHER: Sparkles,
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
      <ol className="relative space-y-5 border-s border-border ps-6">
        {activities.map((activity) => {
          const Icon = ACTIVITY_ICONS[activity.type] ?? Sparkles;
          return (
            <li key={activity.id} className="relative">
              <span className="absolute -start-[37px] top-1 flex size-7 items-center justify-center rounded-full border border-border bg-card text-primary shadow-xs">
                <Icon className="size-3.5" />
              </span>

              <div className="rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/15">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {t(`types.${activity.type}`)}
                      </Badge>
                      <h3 className="text-sm font-semibold text-foreground">
                        {activity.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>{formatDateTime(activity.occurredAt, locale)}</span>
                      <span aria-hidden="true">•</span>
                      <span>{formatRelativeDate(activity.occurredAt, locale)}</span>
                      {showContact ? (
                        <>
                          <span aria-hidden="true">•</span>
                          <Link
                            href={`/contacts/${activity.contact.id}`}
                            className="inline-flex items-center gap-1 font-medium text-foreground hover:text-primary hover:underline"
                          >
                            <User className="size-3" />
                            <span>{activity.contact.fullName}</span>
                          </Link>
                          {activity.contact.archivedAt ? (
                            <Badge variant="outline" className="text-[10px]">
                              {tContacts("archivedTab")}
                            </Badge>
                          ) : null}
                        </>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={tCommon("edit")}
                      onClick={() => onEdit(activity)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={tCommon("delete")}
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => setDeletingActivity(activity)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {activity.description ? (
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {activity.description}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>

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
