"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Check, Languages } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { setLocaleAction } from "@/i18n/actions";
import type { AppLocale } from "@/i18n/config";

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("settings.language");
  const [pending, startTransition] = React.useTransition();

  function handleSelect(nextLocale: AppLocale) {
    if (nextLocale === locale || pending) return;
    startTransition(async () => {
      const result = await setLocaleAction(nextLocale);
      if (result.ok) {
        toast.success(t("switched"));
        router.refresh();
      }
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            disabled={pending}
            aria-label={t("title")}
            className="gap-1.5"
          />
        }
      >
        <Languages className="size-4" />
        <span className="hidden text-xs font-medium sm:inline">
          {locale === "ar" ? t("arabic") : t("english")}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem onClick={() => handleSelect("ar")} className="justify-between">
          <span>{t("arabic")}</span>
          {locale === "ar" ? <Check className="size-4 text-primary" /> : null}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleSelect("en")} className="justify-between">
          <span>{t("english")}</span>
          {locale === "en" ? <Check className="size-4 text-primary" /> : null}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
