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
      style: "border-status-success/35 bg-status-success/15 text-status-success",
    };
  }
  if (entry.toStage === "LOST") {
    return {
      icon: XCircle,
      style: "border-destructive/35 bg-destructive/15 text-destructive",
    };
  }
  if (!entry.fromStage) {
    return {
      icon: Sparkles,
      style: "border-status-info/35 bg-status-info/15 text-status-info",
    };
  }
  return {
    icon: ArrowRightLeft,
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
    <div className="overflow-hidden rounded-xl border border-border bg-card divide-y divide-border">
      {history.map((entry) => {
        const { icon: Icon, style } = getEntryMeta(entry);
        return (
          <div
            key={entry.id}
            className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/20 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex min-w-0 items-start gap-3">
              <span
                className={cn(
                  "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border",
                  style
                )}
              >
                <Icon className="size-4" />
              </span>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {entry.fromStage ? (
                    <>
                      <StageBadge stage={entry.fromStage} />
                      <ArrowIcon className="size-3.5 shrink-0 text-muted-foreground" />
                    </>
                  ) : null}
                  <StageBadge stage={entry.toStage} />
                  {entry.service ? (
                    <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
                      <Briefcase className="size-3" />
                      <span>{entry.service.name}</span>
                    </Badge>
                  ) : null}
                </div>

                {entry.note ? (
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">
                    {entry.note}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground sm:flex-col sm:items-end sm:gap-0.5">
              <span className="inline-flex items-center gap-1 text-foreground/80">
                <Clock className="size-3 text-muted-foreground" />
                <span>{formatDateTime(entry.changedAt, locale)}</span>
              </span>
              <span>{formatRelativeDate(entry.changedAt, locale)}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
