"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { Check, Languages, Monitor, Moon, Palette, Sun } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { usePalette } from "@/components/providers/palette-provider";
import { PALETTE_METADATA, type PaletteId } from "@/config/themes";
import { setLocaleAction } from "@/i18n/actions";
import type { AppLocale } from "@/i18n/config";
import { cn } from "@/lib/utils";

export function SettingsView() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { palette, setPalette, mounted } = usePalette();
  const t = useTranslations("settings");
  const tRoot = useTranslations();
  const [localePending, startLocaleTransition] = React.useTransition();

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

  function handlePaletteSelect(nextPalette: PaletteId) {
    setPalette(nextPalette);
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

      {/* Appearance Mode */}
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

      {/* Four Color Palettes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="size-4 text-primary" />
            <span>{t("palette.title")}</span>
          </CardTitle>
          <CardDescription>{t("palette.description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {PALETTE_METADATA.map((item) => {
              const active = mounted && palette === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePaletteSelect(item.id)}
                  className={cn(
                    "group flex flex-col gap-3 rounded-xl border p-4 text-start transition-all",
                    active
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card hover:border-foreground/20 hover:bg-muted/30"
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-medium text-foreground">
                      {tRoot(item.translationKey)}
                    </span>
                    {active ? (
                      <Badge variant="default" className="gap-1">
                        <Check className="size-3" />
                        {t("palette.active")}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {tRoot(item.descriptionKey)}
                  </p>

                  {/* Live Scoped Palette Preview using themes.css variables */}
                  <div
                    data-palette={item.id}
                    className={cn(
                      "w-full rounded-lg border border-border bg-background p-3",
                      isDark ? "dark" : ""
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="size-4 rounded-full bg-primary" />
                        <span className="size-4 rounded-full bg-secondary border border-border" />
                        <span className="size-4 rounded-full bg-accent border border-border" />
                        <span className="size-4 rounded-full bg-chart-2" />
                      </div>
                      <span className="rounded-md bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">
                        {t("palette.previewBadge")}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <Separator />

          {/* Active Theme Live Preview */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">{t("palette.preview")}</p>
            <div className="rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground">
                      {t("palette.previewCardTitle")}
                    </h4>
                    <Badge variant="secondary">{t("palette.previewBadge")}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("palette.previewCardSubtitle")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button type="button" size="sm">
                    {t("palette.previewPrimary")}
                  </Button>
                  <Button type="button" size="sm" variant="secondary">
                    {t("palette.previewSecondary")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
