"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Briefcase,
  CheckCircle2,
  Clock,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ContactStage } from "@/generated/prisma/client";
import { getDirection, type AppLocale } from "@/i18n/config";
import { formatDateTime, formatRelativeDate } from "@/lib/utils/date";
import { cn } from "@/lib/utils";
import { StageBadge } from "./stage-badge";

export interface StageHistoryItem {
  id: string;
  fromStage: ContactStage | null;
  toStage: ContactStage;
  note: string | null;
  changedAt: string;
  service: {
    id: string;
    name: string;
  } | null;
}

interface StageHistoryTimelineProps {
  history: StageHistoryItem[];
}

function getEntryMeta(entry: StageHistoryItem) {
  if (entry.toStage === "CLIENT") {
    return {
      icon: CheckCircle2,
      eventKey: "converted" as const,
      accent: "bg-status-success",
      style: "border-status-success/35 bg-status-success/15 text-status-success",
    };
  }
  if (entry.toStage === "LOST") {
    return {
      icon: XCircle,
      eventKey: "lost" as const,
      accent: "bg-destructive",
      style: "border-destructive/35 bg-destructive/15 text-destructive",
    };
  }
  if (!entry.fromStage) {
    return {
      icon: Sparkles,
      eventKey: "initial" as const,
      accent: "bg-status-info",
      style: "border-status-info/35 bg-status-info/15 text-status-info",
    };
  }
  return {
    icon: ArrowRightLeft,
    eventKey: "moved" as const,
    accent: "bg-foreground/30",
    style: "border-border bg-muted text-foreground",
  };
}

export function StageHistoryTimeline({ history }: StageHistoryTimelineProps) {
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const t = useTranslations("pipeline");
  const ArrowIcon = dir === "rtl" ? ArrowLeft : ArrowRight;

  if (history.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card/50 py-10 text-center text-sm text-muted-foreground">
        {t("historyEmpty")}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {history.map((entry) => {
        const { icon: Icon, eventKey, accent, style } = getEntryMeta(entry);
        return (
          <div
            key={entry.id}
            className="flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:border-foreground/20 hover:shadow-sm"
          >
            <div className={cn("h-1 w-full", accent)} />

            <div className="flex flex-1 flex-col justify-between gap-3.5 p-4">
              <div className="space-y-3">
                {/* Card Header */}
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg border",
                        style
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {t(`historyEvents.${eventKey}`)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {formatRelativeDate(entry.changedAt, locale)}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stage Transition + Service */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {entry.fromStage ? (
                    <>
                      <StageBadge stage={entry.fromStage} />
                      <ArrowIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    </>
                  ) : null}
                  <StageBadge stage={entry.toStage} />
                  {entry.service ? (
                    <Badge
                      variant="secondary"
                      className="gap-1 text-[11px] font-medium"
                    >
                      <Briefcase className="size-3" />
                      <span className="truncate">{entry.service.name}</span>
                    </Badge>
                  ) : null}
                </div>

                {/* Optional Note */}
                {entry.note ? (
                  <p className="whitespace-pre-wrap rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                    {entry.note}
                  </p>
                ) : null}
              </div>

              {/* Footer Timestamp */}
              <div className="flex items-center gap-1.5 border-t border-border/60 pt-2.5 text-[11px] text-muted-foreground">
                <Clock className="size-3 shrink-0" />
                <span>{formatDateTime(entry.changedAt, locale)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
