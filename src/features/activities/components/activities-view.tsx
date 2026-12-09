"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Activity, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import {
  ACTIVITY_TYPES,
  type ActivityTypeValue,
} from "../schemas/activity.schema";
import type { ActivityItem } from "../types/activity.types";
import { ActivityFormDialog } from "./activity-form-dialog";
import { ActivityTimeline } from "./activity-timeline";

const ALL_VALUE = "ALL";

interface ActivitiesViewProps {
  activities: ActivityItem[];
  contacts: ContactOption[];
  initialType: ActivityTypeValue | "ALL";
  initialContactId: string;
}

export function ActivitiesView({
  activities,
  contacts,
  initialType,
  initialContactId,
}: ActivitiesViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations("activities");
  const tContacts = useTranslations("contacts");
  const tCommon = useTranslations("common");

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingActivity, setEditingActivity] = React.useState<ActivityItem | null>(null);

  const updateQuery = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === ALL_VALUE) {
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

  const hasFilters = initialType !== "ALL" || Boolean(initialContactId);
  const selectedContact = contacts.find((c) => c.id === initialContactId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Button
            onClick={() => setCreateOpen(true)}
            disabled={contacts.length === 0}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            <span>{t("logActivity")}</span>
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Select
          value={initialType}
          onValueChange={(value) =>
            updateQuery({ type: value && value !== ALL_VALUE ? value : null })
          }
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue>
              {initialType === "ALL" ? t("allTypes") : t(`types.${initialType}`)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>{t("allTypes")}</SelectItem>
            {ACTIVITY_TYPES.map((type) => (
              <SelectItem key={type} value={type}>
                {t(`types.${type}`)}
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
          <SelectTrigger className="w-full sm:w-60">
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
            className="gap-1.5"
            onClick={() => updateQuery({ type: null, contactId: null })}
          >
            <X className="size-3.5" />
            <span>{tCommon("clearFilters")}</span>
          </Button>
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
                onClick={() => updateQuery({ type: null, contactId: null })}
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
