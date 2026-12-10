"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  Calendar,
  CalendarDays,
  Download,
  Mail,
  MapPin,
  Phone,
  Plus,
  Sparkles,
  StickyNote,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import type { AppLocale } from "@/i18n/config";
import { formatNumber } from "@/lib/utils/date";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_TYPES,
  type ActivityTypeValue,
} from "../schemas/activity.schema";
import {
  ACTIVITY_DATE_RANGES,
  type ActivityDateRange,
  type ActivityItem,
} from "../types/activity.types";
import { ActivityFormDialog } from "./activity-form-dialog";
import { ActivityTimeline } from "./activity-timeline";

const ALL_VALUE = "ALL";

const TYPE_ICONS: Record<
  ActivityTypeValue,
  React.ComponentType<{ className?: string }>
> = {
  CALL: Phone,
  MEETING: Calendar,
  VISIT: MapPin,
  EMAIL: Mail,
  NOTE: StickyNote,
  OTHER: Sparkles,
};

interface ActivitiesViewProps {
  activities: ActivityItem[];
  contacts: ContactOption[];
  initialType: ActivityTypeValue | "ALL";
  initialContactId: string;
  initialRange: ActivityDateRange;
  initialFrom: string;
  initialTo: string;
}

export function ActivitiesView({
  activities,
  contacts,
  initialType,
  initialContactId,
  initialRange,
  initialFrom,
  initialTo,
}: ActivitiesViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("activities");
  const tContacts = useTranslations("contacts");
  const tCommon = useTranslations("common");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingActivity, setEditingActivity] = React.useState<ActivityItem | null>(null);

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
      router.replace(queryString ? `/activities?${queryString}` : "/activities");
    },
    [router, searchParams]
  );

  const hasFilters =
    initialType !== "ALL" ||
    Boolean(initialContactId) ||
    initialRange !== "all" ||
    Boolean(initialFrom) ||
    Boolean(initialTo);

  const selectedContact = contacts.find((c) => c.id === initialContactId);

  const exportUrl = React.useMemo(() => {
    const params = new URLSearchParams();
    if (initialType !== "ALL") params.set("type", initialType);
    if (initialContactId) params.set("contactId", initialContactId);
    if (initialRange !== "all") params.set("range", initialRange);
    if (initialRange === "custom" && initialFrom) params.set("from", initialFrom);
    if (initialRange === "custom" && initialTo) params.set("to", initialTo);
    const qs = params.toString();
    return qs ? `/api/export/activities?${qs}` : "/api/export/activities";
  }, [initialType, initialContactId, initialRange, initialFrom, initialTo]);

  const typeCounts = React.useMemo(() => {
    const map: Record<string, number> = { ALL: activities.length };
    for (const type of ACTIVITY_TYPES) map[type] = 0;
    for (const item of activities) {
      map[item.type] = (map[item.type] ?? 0) + 1;
    }
    return map;
  }, [activities]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              render={<a href={exportUrl} download />}
              variant="outline"
              size="sm"
              className="gap-1.5"
            >
              <Download className="size-4" />
              <span>{tCommon("exportExcel")}</span>
            </Button>
            <Button
              onClick={() => setCreateOpen(true)}
              disabled={contacts.length === 0}
              className="gap-1.5"
            >
              <Plus className="size-4" />
              <span>{t("logActivity")}</span>
            </Button>
          </div>
        }
      />

      {/* Modern Pill Filter Strip + Contact & Date Filters */}
      <div className="space-y-3 rounded-xl border border-border bg-card/60 p-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => updateQuery({ type: null })}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                initialType === "ALL"
                  ? "bg-primary text-primary-foreground shadow-2xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <span>{t("allTypes")}</span>
              <Badge
                variant={initialType === "ALL" ? "secondary" : "outline"}
                className="h-4 px-1.5 text-[10px]"
              >
                {formatNumber(typeCounts.ALL, locale)}
              </Badge>
            </button>

            {ACTIVITY_TYPES.map((type) => {
              const Icon = TYPE_ICONS[type];
              const active = initialType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => updateQuery({ type })}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all",
                    active
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="size-3.5" />
                  <span>{t(`types.${type}`)}</span>
                  {initialType === "ALL" && typeCounts[type] > 0 ? (
                    <span className="text-[10px] opacity-70">
                      {formatNumber(typeCounts[type], locale)}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select
              value={initialRange}
              onValueChange={(value) => {
                const nextRange = (value ?? "all") as ActivityDateRange;
                if (nextRange !== "custom") {
                  updateQuery({
                    range: nextRange === "all" ? null : nextRange,
                    from: null,
                    to: null,
                  });
                } else {
                  updateQuery({ range: "custom" });
                }
              }}
            >
              <SelectTrigger className="w-full sm:w-44">
                <CalendarDays className="size-3.5 text-muted-foreground" />
                <SelectValue>{t(`dateRanges.${initialRange}`)}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ACTIVITY_DATE_RANGES.map((rangeOption) => (
                  <SelectItem key={rangeOption} value={rangeOption}>
                    {t(`dateRanges.${rangeOption}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={initialContactId || ALL_VALUE}
              onValueChange={(value) =>
                updateQuery({ contactId: value && value !== ALL_VALUE ? value : null })
              }
            >
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue>
                  {selectedContact ? selectedContact.fullName : t("allContacts")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>{t("allContacts")}</SelectItem>
                {contacts.map((contact) => (
                  <SelectItem key={contact.id} value={contact.id}>
                    {contact.fullName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="shrink-0 gap-1"
                onClick={() =>
                  updateQuery({
                    type: null,
                    contactId: null,
                    range: null,
                    from: null,
                    to: null,
                  })
                }
              >
                <X className="size-3.5" />
                <span>{tCommon("clearFilters")}</span>
              </Button>
            ) : null}
          </div>
        </div>

        {/* Custom Specific Date / Date Range Inputs */}
        {initialRange === "custom" ? (
          <div className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <Label htmlFor="activity-filter-from" className="text-xs text-muted-foreground">
                {t("dateFrom")}
              </Label>
              <Input
                id="activity-filter-from"
                type="date"
                dir="ltr"
                value={initialFrom}
                onChange={(e) => updateQuery({ from: e.target.value || null })}
                className="h-8 w-full sm:w-44"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="activity-filter-to" className="text-xs text-muted-foreground">
                {t("dateTo")} ({tCommon("optional")})
              </Label>
              <Input
                id="activity-filter-to"
                type="date"
                dir="ltr"
                value={initialTo}
                onChange={(e) => updateQuery({ to: e.target.value || null })}
                className="h-8 w-full sm:w-44"
              />
            </div>
          </div>
        ) : null}
      </div>

      {/* Timeline or Empty State */}
      {activities.length === 0 ? (
        <EmptyState
          icon={<Activity className="size-5" />}
          title={hasFilters ? t("empty.filteredTitle") : t("empty.title")}
          description={
            hasFilters
              ? t("empty.filteredDescription")
              : contacts.length === 0
                ? t("empty.noContactsHint")
                : t("empty.description")
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() =>
                  updateQuery({
                    type: null,
                    contactId: null,
                    range: null,
                    from: null,
                    to: null,
                  })
                }
              >
                {tCommon("clearFilters")}
              </Button>
            ) : contacts.length === 0 ? (
              <Button render={<Link href="/contacts" />}>
                {tContacts("addContact")}
              </Button>
            ) : (
              <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
                <Plus className="size-4" />
                <span>{t("logActivity")}</span>
              </Button>
            )
          }
        />
      ) : (
        <ActivityTimeline
          activities={activities}
          showContact
          onEdit={(activity) => setEditingActivity(activity)}
          onDeleted={() => router.refresh()}
        />
      )}

      {/* Dialogs */}
      <ActivityFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        contacts={contacts}
        defaultContactId={initialContactId || undefined}
        onSuccess={() => router.refresh()}
      />

      <ActivityFormDialog
        open={Boolean(editingActivity)}
        onOpenChange={(open) => !open && setEditingActivity(null)}
        contacts={contacts}
        activity={editingActivity}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
