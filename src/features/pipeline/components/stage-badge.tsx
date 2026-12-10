"use client";

import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import type { ContactStage } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

const STAGE_STYLES: Record<ContactStage, string> = {
  LEAD: "border-border bg-muted text-muted-foreground",
  CONTACTED: "border-status-info/30 bg-status-info/15 text-status-info",
  QUALIFIED: "border-status-info/40 bg-status-info/20 text-status-info",
  PROPOSAL: "border-status-warning/35 bg-status-warning/15 text-status-warning",
  NEGOTIATION: "border-status-warning/50 bg-status-warning/25 text-status-warning",
  CLIENT: "border-status-success/40 bg-status-success/15 text-status-success",
  LOST: "border-destructive/30 bg-destructive/10 text-destructive",
};

interface StageBadgeProps {
  stage: ContactStage;
  className?: string;
}

export function StageBadge({ stage, className }: StageBadgeProps) {
  const t = useTranslations("pipeline.stages");

  return (
    <Badge
      variant="outline"
      className={cn("font-medium", STAGE_STYLES[stage], className)}
    >
      {t(stage)}
    </Badge>
  );
}
