"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { CalendarIcon, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import { getDirection, type AppLocale } from "@/i18n/config";
import {
  formatDate,
  getDateFnsLocale,
  parseLocalDateInput,
  toDateInputValue,
} from "@/lib/utils/date";
import { cn } from "@/lib/utils";
import { createTaskAction, updateTaskAction } from "../actions/task.actions";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  taskSchema,
  type TaskFormValues,
  type TaskPriorityValue,
  type TaskStatusValue,
} from "../schemas/task.schema";

const NO_CONTACT_VALUE = "__none__";

export interface EditableTask {
  id: string;
  contactId: string | null;
  title: string;
  description: string | null;
  status: TaskStatusValue;
  priority: TaskPriorityValue;
  dueDate: string | null;
  contact?: {
    id: string;
    fullName: string;
  } | null;
}

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contacts: ContactOption[];
  defaultContactId?: string;
  lockContact?: boolean;
  task?: EditableTask | null;
  onSuccess?: () => void;
}

function getDefaultValues(
  task?: EditableTask | null,
  defaultContactId?: string
): TaskFormValues {
  return {
    title: task?.title ?? "",
    description: task?.description ?? "",
    contactId: task?.contactId ?? defaultContactId ?? "",
    status: task?.status ?? "TODO",
    priority: task?.priority ?? "MEDIUM",
    dueDate: toDateInputValue(task?.dueDate),
  };
}

export function TaskFormDialog({
  open,
  onOpenChange,
  contacts,
  defaultContactId,
  lockContact = false,
  task,
  onSuccess,
}: TaskFormDialogProps) {
  const isEdit = Boolean(task);
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const t = useTranslations("tasks");
  const tContacts = useTranslations("contacts");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  const effectiveContacts = React.useMemo(() => {
    if (!task?.contact) return contacts;
    if (contacts.some((c) => c.id === task.contact?.id)) return contacts;
    return [
      {
        id: task.contact.id,
        fullName: `${task.contact.fullName} (${tContacts("archivedTab")})`,
        company: null,
      },
      ...contacts,
    ];
  }, [task, contacts, tContacts]);

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: getDefaultValues(task, defaultContactId),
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
      reset(getDefaultValues(task, defaultContactId));
    }
  }, [open, task, defaultContactId, reset]);

  async function onSubmit(values: TaskFormValues) {
    const result =
      isEdit && task
        ? await updateTaskAction(task.id, values)
        : await createTaskAction(values);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof TaskFormValues, {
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
          <DialogTitle>{isEdit ? t("editTask") : t("addTask")}</DialogTitle>
          <DialogDescription>
            {isEdit ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="task-title">
              {t("fields.title")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="task-title"
              placeholder={t("fields.titlePlaceholder")}
              aria-invalid={Boolean(errors.title)}
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.title.message)}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="task-priority">{t("fields.priority")}</Label>
              <Controller
                control={control}
                name="priority"
                render={({ field }) => {
                  const val = field.value ?? "MEDIUM";
                  return (
                    <Select
                      value={val}
                      onValueChange={(value) =>
                        field.onChange((value ?? "MEDIUM") as TaskPriorityValue)
                      }
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="task-priority" className="w-full">
                        <SelectValue>{t(`priorities.${val}`)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_PRIORITIES.map((priority) => (
                          <SelectItem key={priority} value={priority}>
                            {t(`priorities.${priority}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-status">{t("fields.status")}</Label>
              <Controller
                control={control}
                name="status"
                render={({ field }) => {
                  const val = field.value ?? "TODO";
                  return (
                    <Select
                      value={val}
                      onValueChange={(value) =>
                        field.onChange((value ?? "TODO") as TaskStatusValue)
                      }
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="task-status" className="w-full">
                        <SelectValue>{t(`statuses.${val}`)}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {TASK_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {t(`statuses.${status}`)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="task-contact">
                {t("fields.contact")}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({tCommon("optional")})
                </span>
              </Label>
              <Controller
                control={control}
                name="contactId"
                render={({ field }) => {
                  const selected = effectiveContacts.find((c) => c.id === field.value);
                  return (
                    <Select
                      value={field.value || NO_CONTACT_VALUE}
                      onValueChange={(value) =>
                        field.onChange(
                          !value || value === NO_CONTACT_VALUE ? "" : value
                        )
                      }
                      disabled={isSubmitting || lockContact}
                    >
                      <SelectTrigger id="task-contact" className="w-full">
                        <SelectValue>
                          {selected ? selected.fullName : t("fields.noContact")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={NO_CONTACT_VALUE}>
                          {t("fields.noContact")}
                        </SelectItem>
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
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="task-dueDate">
                {t("fields.dueDate")}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({tCommon("optional")})
                </span>
              </Label>
              <Controller
                control={control}
                name="dueDate"
                render={({ field }) => {
                  const selectedDate = parseLocalDateInput(field.value) ?? undefined;
                  return (
                    <div className="flex items-center gap-1.5">
                      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                        <PopoverTrigger
                          render={
                            <Button
                              id="task-dueDate"
                              type="button"
                              variant="outline"
                              disabled={isSubmitting}
                              className={cn(
                                "w-full justify-start text-start font-normal",
                                !selectedDate && "text-muted-foreground"
                              )}
                            />
                          }
                        >
                          <CalendarIcon className="size-4 shrink-0" />
                          <span className="truncate">
                            {selectedDate
                              ? formatDate(selectedDate, locale, "PP")
                              : t("fields.pickDate")}
                          </span>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-auto p-0">
                          <Calendar
                            mode="single"
                            dir={dir}
                            locale={getDateFnsLocale(locale)}
                            selected={selectedDate}
                            onSelect={(date) => {
                              field.onChange(date ? toDateInputValue(date) : "");
                              setCalendarOpen(false);
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      {field.value ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={isSubmitting}
                          aria-label={t("fields.clearDate")}
                          onClick={() => field.onChange("")}
                        >
                          <X className="size-4" />
                        </Button>
                      ) : null}
                    </div>
                  );
                }}
              />
              {errors.dueDate?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.dueDate.message)}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="task-description">
              {t("fields.description")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Textarea
              id="task-description"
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
