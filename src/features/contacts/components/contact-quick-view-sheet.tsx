"use client";

import * as React from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Activity,
  Archive,
  ArchiveRestore,
  Briefcase,
  Building2,
  CheckSquare,
  ExternalLink,
  Mail,
  Pencil,
  Phone,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { getDirection, type AppLocale } from "@/i18n/config";
import { formatDate, formatNumber } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import type { ContactListItem } from "../types/contact.types";

interface ContactQuickViewSheetProps {
  contact: ContactListItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (contact: ContactListItem) => void;
  onArchive: (contact: ContactListItem) => void;
  onRestore: (contact: ContactListItem) => void;
}

export function ContactQuickViewSheet({
  contact,
  open,
  onOpenChange,
  onEdit,
  onArchive,
  onRestore,
}: ContactQuickViewSheetProps) {
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const t = useTranslations("contacts");
  const tCommon = useTranslations("common");

  if (!contact) return null;

  const isArchived = Boolean(contact.archivedAt);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={dir === "rtl" ? "left" : "right"}
        className="w-full overflow-y-auto sm:max-w-md"
      >
        <SheetHeader className="text-start">
          <div className="flex items-center gap-3 pe-8">
            <Avatar className="size-12 border border-border">
              <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                {getInitials(contact.fullName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <SheetTitle className="truncate text-lg">{contact.fullName}</SheetTitle>
              <SheetDescription className="truncate">
                {[contact.jobTitle, contact.company].filter(Boolean).join(" • ") ||
                  t("details.title")}
              </SheetDescription>
            </div>
          </div>
          {isArchived ? (
            <div className="pt-2">
              <Badge variant="secondary">{t("archivedTab")}</Badge>
            </div>
          ) : null}
        </SheetHeader>

        <div className="space-y-5 px-4">
          <Separator />

          <div className="space-y-3 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("details.contactInfo")}
            </p>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-muted-foreground" />
                <span dir="ltr" className="text-foreground">
                  {contact.phone || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="size-4 shrink-0 text-muted-foreground" />
                <span dir="ltr" className="truncate text-foreground">
                  {contact.email || "—"}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Building2 className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{contact.company || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Briefcase className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-foreground">{contact.jobTitle || "—"}</span>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Activity className="size-3.5" />
                <span>{t("details.activities")}</span>
              </div>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {formatNumber(contact._count.activities, locale)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CheckSquare className="size-3.5" />
                <span>{t("details.tasks")}</span>
              </div>
              <p className="mt-1 text-lg font-semibold text-foreground">
                {formatNumber(contact._count.tasks, locale)}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("details.notes")}
            </p>
            <p className="whitespace-pre-wrap rounded-lg border border-border bg-muted/30 p-3 text-sm text-foreground">
              {contact.notes || t("details.noNotes")}
            </p>
          </div>

          <div className="space-y-1 text-xs text-muted-foreground">
            <p>
              {tCommon("createdAt")}: {formatDate(contact.createdAt, locale, "PP")}
            </p>
            <p>
              {tCommon("updatedAt")}: {formatDate(contact.updatedAt, locale, "PP")}
            </p>
          </div>
        </div>

        <SheetFooter className="border-t border-border">
          <Button
            render={<Link href={`/contacts/${contact.id}`} onClick={() => onOpenChange(false)} />}
            className="w-full gap-2"
          >
            <ExternalLink className="size-4" />
            <span>{t("details.openFullProfile")}</span>
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="gap-1.5"
              onClick={() => {
                onOpenChange(false);
                onEdit(contact);
              }}
            >
              <Pencil className="size-3.5" />
              <span>{tCommon("edit")}</span>
            </Button>
            {isArchived ? (
              <Button
                type="button"
                variant="secondary"
                className="gap-1.5"
                onClick={() => {
                  onOpenChange(false);
                  onRestore(contact);
                }}
              >
                <ArchiveRestore className="size-3.5" />
                <span>{tCommon("restore")}</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="destructive"
                className="gap-1.5"
                onClick={() => {
                  onOpenChange(false);
                  onArchive(contact);
                }}
              >
                <Archive className="size-3.5" />
                <span>{tCommon("archive")}</span>
              </Button>
            )}
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
