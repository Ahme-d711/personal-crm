"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import { toDateTimeLocalValue } from "@/lib/utils/date";
import {
  createActivityAction,
  updateActivityAction,
} from "../actions/activity.actions";
import {
  ACTIVITY_TYPES,
  activitySchema,
  type ActivityFormValues,
  type ActivityTypeValue,
} from "../schemas/activity.schema";

export interface EditableActivity {
  id: string;
  contactId: string;
  type: ActivityTypeValue;
  title: string;
  description: string | null;
  occurredAt: string;
  contact?: {
    id: string;
    fullName: string;
    company?: string | null;
  };
}

interface ActivityFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contacts: ContactOption[];
  defaultContactId?: string;
  lockContact?: boolean;
  activity?: EditableActivity | null;
  onSuccess?: () => void;
}

function getDefaultValues(
  activity?: EditableActivity | null,
  defaultContactId?: string
): ActivityFormValues {
  return {
    contactId: activity?.contactId ?? defaultContactId ?? "",
    type: activity?.type ?? "NOTE",
    title: activity?.title ?? "",
    description: activity?.description ?? "",
    occurredAt: toDateTimeLocalValue(activity?.occurredAt ?? new Date()),
  };
}

export function ActivityFormDialog({
  open,
  onOpenChange,
  contacts,
  defaultContactId,
  lockContact = false,
  activity,
  onSuccess,
}: ActivityFormDialogProps) {
  const isEdit = Boolean(activity);
  const t = useTranslations("activities");
  const tContacts = useTranslations("contacts");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const effectiveContacts = React.useMemo(() => {
    if (!activity?.contact) return contacts;
    if (contacts.some((c) => c.id === activity.contact?.id)) return contacts;
    return [
      {
        id: activity.contact.id,
        fullName: `${activity.contact.fullName} (${tContacts("archivedTab")})`,
        company: activity.contact.company ?? null,
      },
      ...contacts,
    ];
  }, [activity, contacts, tContacts]);

  const form = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: getDefaultValues(activity, defaultContactId),
  });

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  React.useEffect(() => {
    if (open) {
      reset(getDefaultValues(activity, defaultContactId));
    }
  }, [open, activity, defaultContactId, reset]);

  async function onSubmit(values: ActivityFormValues) {
    const result =
      isEdit && activity
        ? await updateActivityAction(activity.id, values)
        : await createActivityAction(values);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof ActivityFormValues, {
            type: "server",
            message: messageKey,
          });
        }
      }
      toast.error(tRoot(result.error));
      return;
    }

    toast.success(isEdit ? t("toast.updated") : t("toast.created"));
    onOpenChange(false);
    onSuccess?.();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="text-start">
          <DialogTitle>{isEdit ? t("editActivity") : t("logActivity")}</DialogTitle>
          <DialogDescription>
            {isEdit ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="activity-contact">
                {t("fields.contact")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Controller
                control={control}
                name="contactId"
                render={({ field }) => {
                  const selected = effectiveContacts.find((c) => c.id === field.value);
                  return (
                    <Select
                      value={field.value || ""}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      disabled={isSubmitting || lockContact}
                    >
                      <SelectTrigger
                        id="activity-contact"
                        className="w-full"
                        aria-invalid={Boolean(errors.contactId)}
                      >
                        <SelectValue>
                          {selected ? selected.fullName : t("fields.selectContact")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {effectiveContacts.map((contact) => (
                          <SelectItem key={contact.id} value={contact.id}>
                            {contact.fullName}
                            {contact.company ? ` — ${contact.company}` : ""}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
              {errors.contactId?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.contactId.message)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="activity-type">
                {t("fields.type")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) =>
                      field.onChange((value ?? "NOTE") as ActivityTypeValue)
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="activity-type"
                      className="w-full"
                      aria-invalid={Boolean(errors.type)}
                    >
                      <SelectValue>{t(`types.${field.value}`)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ACTIVITY_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {t(`types.${type}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.type?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.type.message)}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="activity-title">
              {t("fields.title")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="activity-title"
              placeholder={t("fields.titlePlaceholder")}
              aria-invalid={Boolean(errors.title)}
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.title.message)}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="activity-occurredAt">
              {t("fields.occurredAt")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="activity-occurredAt"
              type="datetime-local"
              dir="ltr"
              aria-invalid={Boolean(errors.occurredAt)}
              disabled={isSubmitting}
              {...register("occurredAt")}
            />
            {errors.occurredAt?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.occurredAt.message)}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="activity-description">
              {t("fields.description")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Textarea
              id="activity-description"
              rows={3}
              placeholder={t("fields.descriptionPlaceholder")}
              aria-invalid={Boolean(errors.description)}
              disabled={isSubmitting}
              {...register("description")}
            />
            {errors.description?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.description.message)}</p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              {tCommon("cancel")}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting ? tCommon("saving") : tCommon("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
