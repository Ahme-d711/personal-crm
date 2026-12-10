"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { BookUser, ChevronLeft, ChevronRight, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { SidebarNav } from "./sidebar-nav";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeControls } from "./theme-controls";
import { logoutAction } from "@/features/auth/actions/auth.actions";
import { getDirection, type AppLocale } from "@/i18n/config";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const locale = useLocale() as AppLocale;
  const dir = getDirection(locale);
  const tApp = useTranslations("app");
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tContacts = useTranslations("contacts");
  const tAuth = useTranslations("auth");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, startLogout] = React.useTransition();

  const pageMeta = React.useMemo(() => {
    if (pathname === "/") {
      return { title: tNav("dashboard"), parent: null as null | { label: string; href: string } };
    }
    if (pathname === "/contacts") {
      return { title: tNav("contacts"), parent: null };
    }
    if (pathname.startsWith("/contacts/")) {
      return {
        title: tContacts("details.title"),
        parent: { label: tNav("contacts"), href: "/contacts" },
      };
    }
    if (pathname.startsWith("/pipeline")) {
      return { title: tNav("pipeline"), parent: null };
    }
    if (pathname.startsWith("/services")) {
      return { title: tNav("services"), parent: null };
    }
    if (pathname.startsWith("/activities")) {
      return { title: tNav("activities"), parent: null };
    }
    if (pathname.startsWith("/tasks")) {
      return { title: tNav("tasks"), parent: null };
    }
    if (pathname.startsWith("/settings")) {
      return { title: tNav("settings"), parent: null };
    }
    return { title: tApp("name"), parent: null };
  }, [pathname, tApp, tContacts, tNav]);

  const BreadcrumbSeparator = dir === "rtl" ? ChevronLeft : ChevronRight;

  if (pathname === "/login") {
    return <>{children}</>;
  }

  function handleLogout() {
    startLogout(async () => {
      await logoutAction();
    });
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-sidebar-border bg-sidebar lg:flex lg:flex-col">
        <div className="flex h-15 items-center gap-2.5 px-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <BookUser className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-sidebar-foreground">
              {tApp("name")}
            </p>
            <p className="truncate text-xs text-muted-foreground">{tApp("tagline")}</p>
          </div>
        </div>
        <Separator className="bg-sidebar-border" />
        <div className="flex-1 overflow-y-auto py-3">
          <SidebarNav />
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            {/* Mobile Navigation Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="lg:hidden"
                    aria-label={tCommon("openMenu")}
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side={dir === "rtl" ? "right" : "left"}
                className="w-72 bg-sidebar p-0 text-sidebar-foreground"
              >
                <SheetHeader className="border-b border-sidebar-border px-5 py-4 text-start">
                  <SheetTitle className="flex items-center gap-2.5 text-sidebar-foreground">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                      <BookUser className="size-4" />
                    </span>
                    <span>{tApp("name")}</span>
                  </SheetTitle>
                  <SheetDescription className="text-xs">
                    {tApp("tagline")}
                  </SheetDescription>
                </SheetHeader>
                <div className="py-3">
                  <SidebarNav onNavigate={() => setMobileOpen(false)} />
                </div>
              </SheetContent>
            </Sheet>

            {/* Breadcrumbs & Page Title */}
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              {pageMeta.parent ? (
                <>
                  <Link
                    href={pageMeta.parent.href}
                    className="truncate text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {pageMeta.parent.label}
                  </Link>
                  <BreadcrumbSeparator className="size-4 shrink-0 text-muted-foreground" />
                </>
              ) : null}
              <span className="truncate font-semibold text-foreground">
                {pageMeta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <ThemeControls />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={loggingOut}
              aria-label={tAuth("signOut")}
              title={tAuth("signOut")}
              onClick={handleLogout}
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
