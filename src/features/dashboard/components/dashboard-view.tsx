import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  Activity,
  AlertCircle,
  CalendarClock,
  CheckSquare,
  Clock,
  Users,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import type { ContactOption } from "@/features/contacts/types/contact.types";
import type { ServiceOption } from "@/features/services/types/service.types";
import type { AppLocale } from "@/i18n/config";
import { formatDate, formatNumber, formatRelativeDate } from "@/lib/utils/date";
import { getInitials } from "@/lib/utils/format";
import { cn } from "@/lib/utils";
import type { DashboardData } from "../queries/dashboard.queries";
import { DashboardQuickActions } from "./dashboard-quick-actions";

interface DashboardViewProps {
  data: DashboardData;
  contacts: ContactOption[];
  services: ServiceOption[];
}

export async function DashboardView({ data, contacts, services }: DashboardViewProps) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("dashboard");
  const tActivities = await getTranslations("activities");
  const tTasks = await getTranslations("tasks");
  const tCommon = await getTranslations("common");

  const metricCards = [
    {
      key: "activeContacts",
      label: t("metrics.activeContacts"),
      value: data.metrics.activeContacts,
      href: "/contacts",
      icon: Users,
      alert: false,
    },
    {
      key: "totalActivities",
      label: t("metrics.totalActivities"),
      value: data.metrics.totalActivities,
      href: "/activities",
      icon: Activity,
      alert: false,
    },
    {
      key: "pendingTasks",
      label: t("metrics.pendingTasks"),
      value: data.metrics.pendingTasks,
      href: "/tasks",
      icon: CheckSquare,
      alert: false,
    },
    {
      key: "overdueTasks",
      label: t("metrics.overdueTasks"),
      value: data.metrics.overdueTasks,
      href: "/tasks?view=overdue",
      icon: AlertCircle,
      alert: data.metrics.overdueTasks > 0,
    },
    {
      key: "upcomingFollowUps",
      label: t("metrics.upcomingFollowUps"),
      value: data.metrics.upcomingFollowUps,
      href: "/tasks?view=upcoming",
      icon: CalendarClock,
      alert: false,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={<DashboardQuickActions contacts={contacts} services={services} />}
      />

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.key} href={card.href} className="group block">
              <Card
                className={cn(
                  "h-full transition-colors group-hover:border-primary/40",
                  card.alert && "border-destructive/40 bg-destructive/[0.03]"
                )}
              >
                <CardContent className="flex items-start justify-between pt-5">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      {card.label}
                    </p>
                    <p
                      className={cn(
                        "text-2xl font-semibold tracking-tight",
                        card.alert ? "text-destructive" : "text-foreground"
                      )}
                    >
                      {formatNumber(card.value, locale)}
                    </p>
                  </div>
                  <div
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg",
                      card.alert
                        ? "bg-destructive/15 text-destructive"
                        : "bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="size-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Overdue Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="size-4 text-destructive" />
              <span>{t("sections.overdueTasks")}</span>
            </CardTitle>
            <Button render={<Link href="/tasks?view=overdue" />} variant="ghost" size="sm">
              {tCommon("viewAll")}
            </Button>
          </CardHeader>
          <CardContent>
            {data.overdueTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("empty.overdueTasks")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.overdueTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <Link
                        href="/tasks?view=overdue"
                        className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {task.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {task.contact ? (
                          <Link
                            href={`/contacts/${task.contact.id}`}
                            className="hover:text-foreground hover:underline"
                          >
                            {task.contact.fullName}
                          </Link>
                        ) : null}
                        {task.dueDate ? (
                          <span className="font-medium text-destructive">
                            {formatDate(task.dueDate, locale, "PP")}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <Badge variant="destructive" className="shrink-0 text-[11px]">
                      {tTasks(`priorities.${task.priority}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Tasks */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClock className="size-4 text-primary" />
              <span>{t("sections.upcomingTasks")}</span>
            </CardTitle>
            <Button render={<Link href="/tasks?view=upcoming" />} variant="ghost" size="sm">
              {tCommon("viewAll")}
            </Button>
          </CardHeader>
          <CardContent>
            {data.upcomingTasks.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("empty.upcomingTasks")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.upcomingTasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <Link
                        href="/tasks?view=upcoming"
                        className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {task.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        {task.contact ? (
                          <Link
                            href={`/contacts/${task.contact.id}`}
                            className="hover:text-foreground hover:underline"
                          >
                            {task.contact.fullName}
                          </Link>
                        ) : null}
                        {task.dueDate ? (
                          <span>{formatDate(task.dueDate, locale, "PP")}</span>
                        ) : null}
                      </div>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-[11px]">
                      {tTasks(`priorities.${task.priority}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="size-4 text-primary" />
              <span>{t("sections.recentActivities")}</span>
            </CardTitle>
            <Button render={<Link href="/activities" />} variant="ghost" size="sm">
              {tCommon("viewAll")}
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentActivities.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("empty.recentActivities")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recentActivities.map((activity) => (
                  <li
                    key={activity.id}
                    className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {activity.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <Link
                          href={`/contacts/${activity.contact.id}`}
                          className="font-medium text-foreground/80 hover:text-primary hover:underline"
                        >
                          {activity.contact.fullName}
                        </Link>
                        <span aria-hidden="true">•</span>
                        <span>{formatRelativeDate(activity.occurredAt, locale)}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="shrink-0 text-[11px]">
                      {tActivities(`types.${activity.type}`)}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recently Added Contacts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-primary" />
              <span>{t("sections.recentContacts")}</span>
            </CardTitle>
            <Button render={<Link href="/contacts" />} variant="ghost" size="sm">
              {tCommon("viewAll")}
            </Button>
          </CardHeader>
          <CardContent>
            {data.recentContacts.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                {t("empty.recentContacts")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.recentContacts.map((contact) => (
                  <li
                    key={contact.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="size-8 border border-border">
                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(contact.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <Link
                          href={`/contacts/${contact.id}`}
                          className="block truncate text-sm font-medium text-foreground hover:text-primary hover:underline"
                        >
                          {contact.fullName}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {[contact.jobTitle, contact.company].filter(Boolean).join(" • ") ||
                            "—"}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatRelativeDate(contact.createdAt, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
