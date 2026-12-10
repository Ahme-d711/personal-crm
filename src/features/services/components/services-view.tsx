"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Briefcase, Pencil, Plus, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { AppLocale } from "@/i18n/config";
import { formatNumber } from "@/lib/utils/date";
import {
  deleteServiceAction,
  toggleServiceActiveAction,
} from "../actions/service.actions";
import type { ServiceItem } from "../types/service.types";
import { ServiceFormDialog } from "./service-form-dialog";

interface ServicesViewProps {
  services: ServiceItem[];
}

export function ServicesView({ services }: ServicesViewProps) {
  const router = useRouter();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("services");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingService, setEditingService] = React.useState<ServiceItem | null>(null);
  const [deletingService, setDeletingService] = React.useState<ServiceItem | null>(null);
  const [togglingId, setTogglingId] = React.useState<string | null>(null);

  async function handleToggle(service: ServiceItem, nextActive: boolean) {
    if (togglingId) return;
    setTogglingId(service.id);
    try {
      const result = await toggleServiceActiveAction(service.id, nextActive);
      if (!result.ok) {
        toast.error(tRoot(result.error));
        return;
      }
      toast.success(t("toast.updated"));
      router.refresh();
    } finally {
      setTogglingId(null);
    }
  }

  async function handleDelete() {
    if (!deletingService) return;
    const result = await deleteServiceAction(deletingService.id);
    if (!result.ok) {
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.deleted"));
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
            <Plus className="size-4" />
            <span>{t("addService")}</span>
          </Button>
        }
      />

      {services.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="size-5" />}
          title={t("empty.title")}
          description={t("empty.description")}
          action={
            <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
              <Plus className="size-4" />
              <span>{t("addService")}</span>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Card key={service.id} className="flex flex-col justify-between">
              <CardHeader className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <CardTitle className="truncate text-base">{service.name}</CardTitle>
                    <Badge variant={service.isActive ? "default" : "secondary"}>
                      {service.isActive ? t("statusActive") : t("statusInactive")}
                    </Badge>
                  </div>
                  <Switch
                    checked={service.isActive}
                    disabled={togglingId === service.id}
                    aria-label={t("fields.isActive")}
                    onCheckedChange={(checked) => handleToggle(service, checked)}
                  />
                </div>
                {service.description ? (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {service.description}
                  </p>
                ) : null}
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Users className="size-3.5" />
                    <span>
                      {t("clientsSummary", {
                        clients: formatNumber(service.activeClients, locale),
                        total: formatNumber(service.totalContacts, locale),
                      })}
                    </span>
                  </div>
                  {service.defaultPrice !== null ? (
                    <span className="font-semibold text-foreground" dir="ltr">
                      {formatNumber(service.defaultPrice, locale)}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setEditingService(service)}
                  >
                    <Pencil className="size-3.5" />
                    <span>{tCommon("edit")}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-destructive"
                    aria-label={tCommon("delete")}
                    onClick={() => setDeletingService(service)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ServiceFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={() => router.refresh()}
      />

      <ServiceFormDialog
        open={Boolean(editingService)}
        onOpenChange={(open) => !open && setEditingService(null)}
        service={editingService}
        onSuccess={() => router.refresh()}
      />

      <ConfirmDialog
        open={Boolean(deletingService)}
        onOpenChange={(open) => !open && setDeletingService(null)}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description", {
          name: deletingService?.name ?? "",
        })}
        confirmLabel={t("deleteDialog.confirm")}
        cancelLabel={tCommon("cancel")}
        loadingLabel={tCommon("deleting")}
        onConfirm={handleDelete}
      />
    </div>
  );
}
