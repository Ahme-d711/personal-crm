"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Archive,
  ArchiveRestore,
  Download,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  User,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { AppLocale } from "@/i18n/config";
import { formatDate, formatNumber } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import {
  archiveContactAction,
  restoreContactAction,
} from "../actions/contact.actions";
import type { ContactListItem, PaginatedContacts } from "../types/contact.types";
import { ContactFormDialog } from "./contact-form-dialog";
import { ContactQuickViewSheet } from "./contact-quick-view-sheet";
import { StageBadge } from "@/features/pipeline/components/stage-badge";
import type { ServiceOption } from "@/features/services/types/service.types";

const ALL_COMPANIES_VALUE = "__all__";

interface ContactsViewProps {
  data: PaginatedContacts;
  services: ServiceOption[];
  initialStatus: "active" | "archived";
  initialSearch: string;
  initialCompany: string;
}

export function ContactsView({
  data,
  services,
  initialStatus,
  initialSearch,
  initialCompany,
}: ContactsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("contacts");
  const tCommon = useTranslations("common");
  const tRoot = useTranslations();

  const [searchInput, setSearchInput] = React.useState(initialSearch);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editingContact, setEditingContact] = React.useState<ContactListItem | null>(null);
  const [quickViewContact, setQuickViewContact] = React.useState<ContactListItem | null>(
    null
  );
  const [archivingContact, setArchivingContact] = React.useState<ContactListItem | null>(
    null
  );
  const [restoringId, setRestoringId] = React.useState<string | null>(null);

  const updateQuery = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const queryString = next.toString();
      router.replace(queryString ? `/contacts?${queryString}` : "/contacts");
    },
    [router, searchParams]
  );

  // Debounce search input updates
  React.useEffect(() => {
    if (searchInput === initialSearch) return;
    const timer = window.setTimeout(() => {
      updateQuery({ search: searchInput.trim() || null, page: null });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, initialSearch, updateQuery]);

  const hasFilters = Boolean(initialSearch || initialCompany);

  async function handleArchiveConfirm() {
    if (!archivingContact) return;
    const result = await archiveContactAction(archivingContact.id);
    if (!result.ok) {
      toast.error(tRoot(result.error));
      return;
    }
    toast.success(t("toast.archived"));
    router.refresh();
  }

  async function handleRestore(contact: ContactListItem) {
    if (restoringId) return;
    setRestoringId(contact.id);
    try {
      const result = await restoreContactAction(contact.id);
      if (!result.ok) {
        toast.error(tRoot(result.error));
        return;
      }
      toast.success(t("toast.restored"));
      router.refresh();
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              render={<a href="/api/export/excel" download />}
              variant="outline"
              size="sm"
              className="gap-1.5"
            >
              <Download className="size-4" />
              <span>{tCommon("exportExcel")}</span>
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
              <Plus className="size-4" />
              <span>{t("addContact")}</span>
            </Button>
          </div>
        }
      />

      {/* Tabs + Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            value={initialStatus}
            onValueChange={(value) =>
              updateQuery({
                status: value === "archived" ? "archived" : null,
                company: null,
                page: null,
              })
            }
          >
            <TabsList>
              <TabsTrigger value="active">{t("activeTab")}</TabsTrigger>
              <TabsTrigger value="archived">{t("archivedTab")}</TabsTrigger>
            </TabsList>
          </Tabs>

          <Badge variant="secondary" className="font-normal">
            {t("count", { count: data.total })}
          </Badge>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 start-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="ps-8"
            />
          </div>

          <Select
            value={initialCompany || ALL_COMPANIES_VALUE}
            onValueChange={(value) =>
              updateQuery({
                company: !value || value === ALL_COMPANIES_VALUE ? null : value,
                page: null,
              })
            }
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue>
                {initialCompany || t("allCompanies")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_COMPANIES_VALUE}>{t("allCompanies")}</SelectItem>
              {data.companies.map((company) => (
                <SelectItem key={company} value={company}>
                  {company}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="gap-1.5"
              onClick={() => {
                setSearchInput("");
                updateQuery({ search: null, company: null, page: null });
              }}
            >
              <X className="size-3.5" />
              <span>{tCommon("clearFilters")}</span>
            </Button>
          ) : null}
        </div>
      </div>

      {/* Contacts Table or Empty State */}
      {data.items.length === 0 ? (
        <EmptyState
          icon={<Users className="size-5" />}
          title={
            hasFilters
              ? t("empty.filteredTitle")
              : initialStatus === "archived"
                ? t("empty.archivedTitle")
                : t("empty.activeTitle")
          }
          description={
            hasFilters
              ? t("empty.filteredDescription")
              : initialStatus === "archived"
                ? t("empty.archivedDescription")
                : t("empty.activeDescription")
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchInput("");
                  updateQuery({ search: null, company: null, page: null });
                }}
              >
                {tCommon("clearFilters")}
              </Button>
            ) : initialStatus === "active" ? (
              <Button onClick={() => setCreateOpen(true)} className="gap-1.5">
                <Plus className="size-4" />
                <span>{t("addContact")}</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <Card className="overflow-hidden py-0">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-start">{t("table.contact")}</TableHead>
                    <TableHead className="text-start">{t("table.stage")}</TableHead>
                    <TableHead className="text-start">{t("table.company")}</TableHead>
                    <TableHead className="text-start">{t("table.phone")}</TableHead>
                    <TableHead className="text-start">{t("table.email")}</TableHead>
                    <TableHead className="text-start">{t("table.createdAt")}</TableHead>
                    <TableHead className="w-24 text-end">{tCommon("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((contact) => {
                    const isArchived = Boolean(contact.archivedAt);
                    return (
                      <TableRow key={contact.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9 border border-border">
                              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                                {getInitials(contact.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <Link
                                href={`/contacts/${contact.id}`}
                                className="block truncate font-medium text-foreground hover:text-primary hover:underline"
                              >
                                {contact.fullName}
                              </Link>
                              {contact.jobTitle ? (
                                <p className="truncate text-xs text-muted-foreground">
                                  {contact.jobTitle}
                                </p>
                              ) : null}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <StageBadge stage={contact.stage} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {contact.company || "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <span dir="ltr">{contact.phone || "—"}</span>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <span dir="ltr">{contact.email || "—"}</span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDate(contact.createdAt, locale, "PP")}
                        </TableCell>
                        <TableCell className="text-end">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={tCommon("quickView")}
                              onClick={() => setQuickViewContact(contact)}
                            >
                              <Eye className="size-4" />
                            </Button>

                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    aria-label={tCommon("actions")}
                                  />
                                }
                              >
                                <MoreHorizontal className="size-4" />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-44">
                                <DropdownMenuItem
                                  onClick={() => setQuickViewContact(contact)}
                                >
                                  <Eye className="size-4" />
                                  <span>{tCommon("quickView")}</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  render={<Link href={`/contacts/${contact.id}`} />}
                                >
                                  <User className="size-4" />
                                  <span>{tCommon("viewDetails")}</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setEditingContact(contact)}
                                >
                                  <Pencil className="size-4" />
                                  <span>{tCommon("edit")}</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                {isArchived ? (
                                  <DropdownMenuItem
                                    disabled={restoringId === contact.id}
                                    onClick={() => handleRestore(contact)}
                                  >
                                    <ArchiveRestore className="size-4" />
                                    <span>{tCommon("restore")}</span>
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem
                                    variant="destructive"
                                    onClick={() => setArchivingContact(contact)}
                                  >
                                    <Archive className="size-4" />
                                    <span>{tCommon("archive")}</span>
                                  </DropdownMenuItem>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {data.totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {tCommon("pageOf", {
              page: formatNumber(data.page, locale),
              total: formatNumber(data.totalPages, locale),
            })}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={data.page <= 1}
              onClick={() => updateQuery({ page: String(data.page - 1) })}
            >
              {tCommon("previous")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={data.page >= data.totalPages}
              onClick={() => updateQuery({ page: String(data.page + 1) })}
            >
              {tCommon("next")}
            </Button>
          </div>
        </div>
      ) : null}

      {/* Dialogs & Sheet */}
      <ContactFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        services={services}
        onSuccess={() => router.refresh()}
      />

      <ContactFormDialog
        open={Boolean(editingContact)}
        onOpenChange={(open) => !open && setEditingContact(null)}
        services={services}
        contact={editingContact}
        onSuccess={() => router.refresh()}
      />

      <ContactQuickViewSheet
        contact={quickViewContact}
        open={Boolean(quickViewContact)}
        onOpenChange={(open) => !open && setQuickViewContact(null)}
        onEdit={(contact) => setEditingContact(contact)}
        onArchive={(contact) => setArchivingContact(contact)}
        onRestore={(contact) => handleRestore(contact)}
      />

      <ConfirmDialog
        open={Boolean(archivingContact)}
        onOpenChange={(open) => !open && setArchivingContact(null)}
        title={t("archiveDialog.title")}
        description={t("archiveDialog.description", {
          name: archivingContact?.fullName ?? "",
        })}
        confirmLabel={t("archiveDialog.confirm")}
        cancelLabel={tCommon("cancel")}
        loadingLabel={tCommon("archiving")}
        onConfirm={handleArchiveConfirm}
      />
    </div>
  );
}
