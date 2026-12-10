"use client";

import * as React from "react";
import Link from "next/link";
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
import type { ServiceOption } from "@/features/services/types/service.types";
import {
  createContactAction,
  updateContactAction,
} from "../actions/contact.actions";
import {
  contactSchema,
  type ContactFormValues,
} from "../schemas/contact.schema";

export interface EditableContact {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  company: string | null;
  jobTitle: string | null;
  notes: string | null;
  primaryServiceId?: string | null;
}

interface ContactFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  services: ServiceOption[];
  contact?: EditableContact | null;
  onSuccess?: (id: string) => void;
}

function getDefaultValues(
  contact?: EditableContact | null,
  services: ServiceOption[] = []
): ContactFormValues {
  return {
    fullName: contact?.fullName ?? "",
    company: contact?.company ?? "",
    serviceId: contact?.primaryServiceId ?? (services.length === 1 ? services[0].id : ""),
    phone: contact?.phone ?? "",
    email: contact?.email ?? "",
    jobTitle: contact?.jobTitle ?? "",
    notes: contact?.notes ?? "",
  };
}

export function ContactFormDialog({
  open,
  onOpenChange,
  services,
  contact,
  onSuccess,
}: ContactFormDialogProps) {
  const isEdit = Boolean(contact);
  const t = useTranslations("contacts");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: getDefaultValues(contact, services),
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
      reset(getDefaultValues(contact, services));
    }
  }, [open, contact, services, reset]);

  async function onSubmit(values: ContactFormValues) {
    const result =
      isEdit && contact
        ? await updateContactAction(contact.id, values)
        : await createContactAction(values);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof ContactFormValues, {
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
    onSuccess?.(result.data.id);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="text-start">
          <DialogTitle>{isEdit ? t("editContact") : t("addContact")}</DialogTitle>
          <DialogDescription>
            {isEdit ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="contact-fullName">
              {t("fields.fullName")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="contact-fullName"
              placeholder={t("fields.fullNamePlaceholder")}
              aria-invalid={Boolean(errors.fullName)}
              disabled={isSubmitting}
              {...register("fullName")}
            />
            {errors.fullName?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.fullName.message)}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-company">
                {t("fields.company")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Input
                id="contact-company"
                placeholder={t("fields.companyPlaceholder")}
                aria-invalid={Boolean(errors.company)}
                disabled={isSubmitting}
                {...register("company")}
              />
              {errors.company?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.company.message)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-service">
                {t("fields.service")}{" "}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </Label>
              <Controller
                control={control}
                name="serviceId"
                render={({ field }) => {
                  const selected = services.find((s) => s.id === field.value);
                  return (
                    <Select
                      value={field.value || ""}
                      onValueChange={(value) => field.onChange(value ?? "")}
                      disabled={isSubmitting || services.length === 0}
                    >
                      <SelectTrigger
                        id="contact-service"
                        className="w-full"
                        aria-invalid={Boolean(errors.serviceId)}
                      >
                        <SelectValue>
                          {selected ? selected.name : t("fields.selectService")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
              {errors.serviceId?.message ? (
                <p className="text-xs text-destructive">
                  {tRoot(errors.serviceId.message)}
                </p>
              ) : null}
              {services.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  <Link
                    href="/services"
                    onClick={() => onOpenChange(false)}
                    className="underline hover:text-foreground"
                  >
                    {t("fields.noServicesHint")}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">
                {t("fields.phone")}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({tCommon("optional")})
                </span>
              </Label>
              <Input
                id="contact-phone"
                dir="ltr"
                placeholder={t("fields.phonePlaceholder")}
                aria-invalid={Boolean(errors.phone)}
                disabled={isSubmitting}
                {...register("phone")}
              />
              {errors.phone?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.phone.message)}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact-email">
                {t("fields.email")}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({tCommon("optional")})
                </span>
              </Label>
              <Input
                id="contact-email"
                type="email"
                dir="ltr"
                placeholder={t("fields.emailPlaceholder")}
                aria-invalid={Boolean(errors.email)}
                disabled={isSubmitting}
                {...register("email")}
              />
              {errors.email?.message ? (
                <p className="text-xs text-destructive">{tRoot(errors.email.message)}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-jobTitle">
              {t("fields.jobTitle")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Input
              id="contact-jobTitle"
              placeholder={t("fields.jobTitlePlaceholder")}
              aria-invalid={Boolean(errors.jobTitle)}
              disabled={isSubmitting}
              {...register("jobTitle")}
            />
            {errors.jobTitle?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.jobTitle.message)}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-notes">
              {t("fields.notes")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Textarea
              id="contact-notes"
              rows={3}
              placeholder={t("fields.notesPlaceholder")}
              aria-invalid={Boolean(errors.notes)}
              disabled={isSubmitting}
              {...register("notes")}
            />
            {errors.notes?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.notes.message)}</p>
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
            <Button type="submit" disabled={isSubmitting || services.length === 0}>
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSubmitting ? tCommon("saving") : tCommon("save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
