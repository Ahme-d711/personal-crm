"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Check, Languages, Monitor, Moon, Sun } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { setLocaleAction } from "@/i18n/actions";
import type { AppLocale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function SettingsView() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const t = useTranslations("settings");
  const [localePending, startLocaleTransition] = React.useTransition();

  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  function handleLocaleChange(nextLocale: AppLocale) {
    if (nextLocale === locale || localePending) return;
    startLocaleTransition(async () => {
      const result = await setLocaleAction(nextLocale);
      if (result.ok) {
        toast.success(t("language.switched"));
        router.refresh();
      }
    });
  }

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <div className="space-y-6">
      {/* Language & Direction */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Languages className="size-4 text-primary" />
            <span>{t("language.title")}</span>
          </CardTitle>
          <CardDescription>{t("language.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                {
                  id: "ar" as const,
                  label: t("language.arabic"),
                  hint: t("language.arabicHint"),
                },
                {
                  id: "en" as const,
                  label: t("language.english"),
                  hint: t("language.englishHint"),
                },
              ] as const
            ).map((option) => {
              const active = locale === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={localePending}
                  onClick={() => handleLocaleChange(option.id)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-4 text-start transition-all",
                    active
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card hover:bg-muted/50"
                  )}
                >
                  <div>
                    <p className="font-medium text-foreground">{option.label}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{option.hint}</p>
                  </div>
                  {active ? (
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3.5" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Appearance Mode (Light / Dark / System) */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              {isDark ? (
                <Moon className="size-4 text-primary" />
              ) : (
                <Sun className="size-4 text-primary" />
              )}
              <span>{t("appearance.title")}</span>
            </CardTitle>
            <CardDescription>{t("appearance.description")}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="quick-dark-mode" className="text-xs text-muted-foreground">
              {t("appearance.quickDarkMode")}
            </Label>
            <Switch
              id="quick-dark-mode"
              checked={isDark}
              onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                { id: "light", label: t("appearance.light"), icon: Sun },
                { id: "dark", label: t("appearance.dark"), icon: Moon },
                { id: "system", label: t("appearance.system"), icon: Monitor },
              ] as const
            ).map((mode) => {
              const Icon = mode.icon;
              const active = mounted && theme === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setTheme(mode.id)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border p-4 text-start transition-all",
                    active
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card hover:bg-muted/50"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 text-muted-foreground" />
                    <span className="text-sm font-medium text-foreground">{mode.label}</span>
                  </span>
                  {active ? (
                    <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="size-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
