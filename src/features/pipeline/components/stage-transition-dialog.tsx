"use client";

import * as React from "react";
import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { updateContactStageAction } from "../actions/pipeline.actions";
import {
  CONTACT_STAGES,
  stageTransitionSchema,
  type ContactStageValue,
  type StageTransitionFormValues,
} from "../schemas/pipeline.schema";

const NO_SERVICE_VALUE = "__none__";

interface StageTransitionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contact: {
    id: string;
    fullName: string;
    stage: ContactStageValue;
  } | null;
  services: ServiceOption[];
  defaultServiceId?: string;
  defaultStage?: ContactStageValue;
  onSuccess?: () => void;
}

export function StageTransitionDialog({
  open,
  onOpenChange,
  contact,
  services,
  defaultServiceId,
  defaultStage,
  onSuccess,
}: StageTransitionDialogProps) {
  const t = useTranslations("pipeline");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StageTransitionFormValues>({
    resolver: zodResolver(stageTransitionSchema),
    defaultValues: {
      contactId: contact?.id ?? "",
      toStage: contact?.stage ?? "LEAD",
      serviceId: defaultServiceId ?? "",
      value: "",
      note: "",
    },
  });

  React.useEffect(() => {
    if (open && contact) {
      reset({
        contactId: contact.id,
        toStage: defaultStage ?? contact.stage,
        serviceId: defaultServiceId ?? "",
        value: "",
        note: "",
      });
    }
  }, [open, contact, defaultServiceId, defaultStage, reset]);

  const selectedStage = useWatch({ control, name: "toStage" });
  const isClientStage = selectedStage === "CLIENT";

  async function onSubmit(values: StageTransitionFormValues) {
    const result = await updateContactStageAction(values);
    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof StageTransitionFormValues, {
            type: "server",
            message: messageKey,
          });
        }
      }
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.stageUpdated"));
    onOpenChange(false);
    onSuccess?.();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-start">
          <DialogTitle>{t("transitionDialog.title")}</DialogTitle>
          <DialogDescription>
            {contact
              ? t("transitionDialog.description", { name: contact.fullName })
              : ""}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="stage-toStage">
              {t("fields.stage")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Controller
              control={control}
              name="toStage"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(val) =>
                    field.onChange((val ?? "LEAD") as ContactStageValue)
                  }
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="stage-toStage" className="w-full">
                    <SelectValue>{t(`stages.${field.value}`)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CONTACT_STAGES.map((stage) => (
                      <SelectItem key={stage} value={stage}>
                        {t(`stages.${stage}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stage-service">
                {t("fields.service")}{" "}
                {isClientStage ? (
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                ) : (
                  <span className="text-xs font-normal text-muted-foreground">
                    ({tCommon("optional")})
                  </span>
                )}
              </Label>
              <Controller
                control={control}
                name="serviceId"
                render={({ field }) => {
                  const selected = services.find((s) => s.id === field.value);
                  return (
                    <Select
                      value={field.value || NO_SERVICE_VALUE}
                      onValueChange={(val) => {
                        const nextId = !val || val === NO_SERVICE_VALUE ? "" : val;
                        field.onChange(nextId);
                        const match = services.find((s) => s.id === nextId);
                        if (match?.defaultPrice !== null && match?.defaultPrice !== undefined) {
                          setValue("value", String(match.defaultPrice));
                        }
                      }}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger
                        id="stage-service"
                        className="w-full"
                        aria-invalid={Boolean(errors.serviceId)}
                      >
                        <SelectValue>
                          {selected ? selected.name : t("fields.noService")}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {!isClientStage ? (
                          <SelectItem value={NO_SERVICE_VALUE}>
                            {t("fields.noService")}
                          </SelectItem>
                        ) : null}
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
              {isClientStage && services.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  <Link href="/services" className="underline hover:text-foreground">
                    {t("noServicesHint")}
                  </Link>
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="stage-value">
                {t("fields.dealValue")}{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  ({tCommon("optional")})
                </span>
              </Label>
              <Input
                id="stage-value"
                type="number"
                min="0"
                step="0.01"
                dir="ltr"
                placeholder="0.00"
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.value)}
                {...register("value")}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="stage-note">
              {t("fields.note")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Textarea
              id="stage-note"
              rows={3}
              placeholder={t("fields.notePlaceholder")}
              disabled={isSubmitting}
              {...register("note")}
            />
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
