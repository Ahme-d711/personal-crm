"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Activity, CheckSquare, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ContactFormDialog } from "@/features/contacts/components/contact-form-dialog";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import { ActivityFormDialog } from "@/features/activities/components/activity-form-dialog";
import { TaskFormDialog } from "@/features/tasks/components/task-form-dialog";

interface DashboardQuickActionsProps {
  contacts: ContactOption[];
}

export function DashboardQuickActions({ contacts }: DashboardQuickActionsProps) {
  const router = useRouter();
  const t = useTranslations("dashboard");
  const tActivities = useTranslations("activities");
  const [contactOpen, setContactOpen] = React.useState(false);
  const [taskOpen, setTaskOpen] = React.useState(false);
  const [activityOpen, setActivityOpen] = React.useState(false);

  const hasContacts = contacts.length > 0;

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setContactOpen(true)} size="sm" className="gap-1.5">
          <UserPlus className="size-4" />
          <span>{t("addContact")}</span>
        </Button>
        <Button
          onClick={() => setTaskOpen(true)}
          variant="outline"
          size="sm"
          className="gap-1.5"
        >
          <CheckSquare className="size-4" />
          <span>{t("addTask")}</span>
        </Button>
        {hasContacts ? (
          <Button
            onClick={() => setActivityOpen(true)}
            variant="outline"
            size="sm"
            className="gap-1.5"
          >
            <Activity className="size-4" />
            <span>{t("logActivity")}</span>
          </Button>
        ) : (
          <Tooltip>
            <TooltipTrigger
              render={
                <span tabIndex={0} className="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled
                    className="gap-1.5"
                  >
                    <Activity className="size-4" />
                    <span>{t("logActivity")}</span>
                  </Button>
                </span>
              }
            />
            <TooltipContent>{tActivities("empty.noContactsHint")}</TooltipContent>
          </Tooltip>
        )}
      </div>

      <ContactFormDialog
        open={contactOpen}
        onOpenChange={setContactOpen}
        onSuccess={() => router.refresh()}
      />

      <TaskFormDialog
        open={taskOpen}
        onOpenChange={setTaskOpen}
        contacts={contacts}
        onSuccess={() => router.refresh()}
      />

      <ActivityFormDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        contacts={contacts}
        onSuccess={() => router.refresh()}
      />
    </>
  );
}
