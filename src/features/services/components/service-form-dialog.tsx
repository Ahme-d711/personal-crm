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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  createServiceAction,
  updateServiceAction,
} from "../actions/service.actions";
import {
  serviceSchema,
  type ServiceFormValues,
} from "../schemas/service.schema";
import type { ServiceItem } from "../types/service.types";

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: ServiceItem | null;
  onSuccess?: () => void;
}

function getDefaults(service?: ServiceItem | null): ServiceFormValues {
  return {
    name: service?.name ?? "",
    description: service?.description ?? "",
    defaultPrice:
      service?.defaultPrice !== null && service?.defaultPrice !== undefined
        ? String(service.defaultPrice)
        : "",
    isActive: service?.isActive ?? true,
  };
}

export function ServiceFormDialog({
  open,
  onOpenChange,
  service,
  onSuccess,
}: ServiceFormDialogProps) {
  const isEdit = Boolean(service);
  const t = useTranslations("services");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: getDefaults(service),
  });

  React.useEffect(() => {
    if (open) {
      reset(getDefaults(service));
    }
  }, [open, service, reset]);

  async function onSubmit(values: ServiceFormValues) {
    const result =
      isEdit && service
        ? await updateServiceAction(service.id, values)
        : await createServiceAction(values);

    if (!result.ok) {
      if (result.fieldErrors) {
        for (const [field, messageKey] of Object.entries(result.fieldErrors)) {
          setError(field as keyof ServiceFormValues, {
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-start">
          <DialogTitle>{isEdit ? t("editService") : t("addService")}</DialogTitle>
          <DialogDescription>
            {isEdit ? t("editDescription") : t("createDescription")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="service-name">
              {t("fields.name")}{" "}
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </Label>
            <Input
              id="service-name"
              placeholder={t("fields.namePlaceholder")}
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
              {...register("name")}
            />
            {errors.name?.message ? (
              <p className="text-xs text-destructive">{tRoot(errors.name.message)}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-price">
              {t("fields.defaultPrice")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Input
              id="service-price"
              type="number"
              min="0"
              step="0.01"
              dir="ltr"
              placeholder="0.00"
              aria-invalid={Boolean(errors.defaultPrice)}
              disabled={isSubmitting}
              {...register("defaultPrice")}
            />
            {errors.defaultPrice?.message ? (
              <p className="text-xs text-destructive">
                {tRoot(errors.defaultPrice.message)}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="service-description">
              {t("fields.description")}{" "}
              <span className="text-xs font-normal text-muted-foreground">
                ({tCommon("optional")})
              </span>
            </Label>
            <Textarea
              id="service-description"
              rows={3}
              placeholder={t("fields.descriptionPlaceholder")}
              disabled={isSubmitting}
              {...register("description")}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-muted/30 px-3 py-2.5">
            <Label htmlFor="service-active" className="text-sm font-medium">
              {t("fields.isActive")}
            </Label>
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <Switch
                  id="service-active"
                  checked={Boolean(field.value)}
                  disabled={isSubmitting}
                  onCheckedChange={field.onChange}
                />
              )}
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
