"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  ArrowRightLeft,
  Briefcase,
  CheckSquare,
  Download,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import type { ServiceOption } from "@/features/services/types/service.types";
import type { AppLocale } from "@/i18n/config";
import { formatNumber } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import type { PipelineContactCard } from "../queries/pipeline.queries";
import { CONTACT_STAGES, type ContactStageValue } from "../schemas/pipeline.schema";
import { StageBadge } from "./stage-badge";
import { StageTransitionDialog } from "./stage-transition-dialog";

const ALL_SERVICES_VALUE = "__all__";

interface PipelineViewProps {
  contacts: PipelineContactCard[];
  services: ServiceOption[];
  initialServiceId: string;
}

export function PipelineView({
  contacts,
  services,
  initialServiceId,
}: PipelineViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("pipeline");
  const tCommon = useTranslations("common");

  const [movingContact, setMovingContact] = React.useState<{
    id: string;
    fullName: string;
    stage: ContactStageValue;
  } | null>(null);

  const grouped = React.useMemo(() => {
    const map = new Map<ContactStageValue, PipelineContactCard[]>();
    for (const stage of CONTACT_STAGES) {
      map.set(stage, []);
    }
    for (const contact of contacts) {
      const bucket = map.get(contact.stage);
      if (bucket) bucket.push(contact);
    }
    return map;
  }, [contacts]);

  function updateServiceFilter(nextServiceId: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (!nextServiceId || nextServiceId === ALL_SERVICES_VALUE) {
      next.delete("serviceId");
    } else {
      next.set("serviceId", nextServiceId);
    }
    const qs = next.toString();
    router.replace(qs ? `/pipeline?${qs}` : "/pipeline");
  }

  const selectedService = services.find((s) => s.id === initialServiceId);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <Button
            render={<a href="/api/export/excel" download />}
            variant="outline"
            size="sm"
            className="gap-1.5"
          >
            <Download className="size-4" />
            <span>{tCommon("exportExcel")}</span>
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={initialServiceId || ALL_SERVICES_VALUE}
          onValueChange={(value) => updateServiceFilter(value)}
        >
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue>
              {selectedService ? selectedService.name : t("allServices")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SERVICES_VALUE}>{t("allServices")}</SelectItem>
            {services.map((service) => (
              <SelectItem key={service.id} value={service.id}>
                {service.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {initialServiceId ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => updateServiceFilter(null)}
          >
            <X className="size-3.5" />
            <span>{tCommon("clearFilters")}</span>
          </Button>
        ) : null}
      </div>

      {/* Horizontal Pipeline Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {CONTACT_STAGES.map((stage) => {
          const items = grouped.get(stage) ?? [];
          return (
            <div
              key={stage}
              className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-muted/30"
            >
              <div className="flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
                <StageBadge stage={stage} />
                <Badge variant="secondary" className="text-xs">
                  {formatNumber(items.length, locale)}
                </Badge>
              </div>

              <div className="flex flex-1 flex-col gap-2.5 p-3">
                {items.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    {t("emptyColumn")}
                  </p>
                ) : (
                  items.map((contact) => (
                    <Card key={contact.id} className="py-0 shadow-2xs">
                      <CardContent className="space-y-3 p-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar className="size-8 border border-border">
                              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                {getInitials(contact.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <Link
                                href={`/contacts/${contact.id}`}
                                className="block truncate text-sm font-medium text-foreground hover:underline"
                              >
                                {contact.fullName}
                              </Link>
                              {contact.company ? (
                                <p className="truncate text-xs text-muted-foreground">
                                  {contact.company}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        {contact.services.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {contact.services.map((cs) => (
                              <Badge
                                key={cs.id}
                                variant="secondary"
                                className="gap-1 text-[11px]"
                              >
                                <Briefcase className="size-3" />
                                <span>{cs.serviceName}</span>
                              </Badge>
                            ))}
                          </div>
                        ) : null}

                        <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                              <Activity className="size-3" />
                              {formatNumber(contact._count.activities, locale)}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <CheckSquare className="size-3" />
                              {formatNumber(contact._count.tasks, locale)}
                            </span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="gap-1"
                            onClick={() =>
                              setMovingContact({
                                id: contact.id,
                                fullName: contact.fullName,
                                stage: contact.stage,
                              })
                            }
                          >
                            <ArrowRightLeft className="size-3" />
                            <span>{t("moveStage")}</span>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      <StageTransitionDialog
        open={Boolean(movingContact)}
        onOpenChange={(open) => !open && setMovingContact(null)}
        contact={movingContact}
        services={services}
        defaultServiceId={initialServiceId || undefined}
        onSuccess={() => router.refresh()}
      />
    </div>
  );
}
