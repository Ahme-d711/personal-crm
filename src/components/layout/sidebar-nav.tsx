"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Activity,
  Briefcase,
  CheckSquare,
  Kanban,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { NAV_ITEMS, type NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

const NAV_ICONS: Record<NavItem["key"], React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  pipeline: Kanban,
  contacts: Users,
  services: Briefcase,
  activities: Activity,
  tasks: CheckSquare,
  settings: Settings,
};

interface SidebarNavProps {
  onNavigate?: () => void;
}

export function SidebarNav({ onNavigate }: SidebarNavProps) {
  const pathname = usePathname();
  const t = useTranslations("nav");

  return (
    <nav aria-label={t("navigation")} className="flex flex-col gap-0.5 px-3 py-2">
      {NAV_ITEMS.map((item) => {
        const Icon = NAV_ICONS[item.key];
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all",
              isActive
                ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-2xs ring-1 ring-border/70"
                : "font-normal text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
            )}
          >
            {isActive ? (
              <span
                aria-hidden="true"
                className="absolute inset-y-2 start-1 w-0.5 rounded-full bg-foreground"
              />
            ) : null}
            <Icon
              className={cn(
                "size-4 shrink-0 transition-colors",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground group-hover:text-foreground"
              )}
            />
            <span className="truncate">{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
