"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePalette } from "@/components/providers/palette-provider";
import { PALETTE_METADATA } from "@/config/themes";

export function ThemeControls() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { palette, setPalette, mounted } = usePalette();
  const tSettings = useTranslations("settings");
  const tRoot = useTranslations();

  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={tSettings("palette.title")}
            />
          }
        >
          <Palette className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{tSettings("palette.title")}</DropdownMenuLabel>
            {PALETTE_METADATA.map((item) => (
              <DropdownMenuItem
                key={item.id}
                onClick={() => setPalette(item.id)}
                className="justify-between"
              >
                <span className="flex items-center gap-2">
                  <span
                    data-palette={item.id}
                    className="inline-block size-3.5 rounded-full border border-border bg-primary"
                  />
                  <span>{tRoot(item.translationKey)}</span>
                </span>
                {mounted && palette === item.id ? (
                  <Check className="size-4 text-primary" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={tSettings("appearance.toggle")}
            />
          }
        >
          {mounted && resolvedTheme === "dark" ? (
            <Moon className="size-4" />
          ) : (
            <Sun className="size-4" />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{tSettings("appearance.title")}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => setTheme("light")}
              className="justify-between"
            >
              <span className="flex items-center gap-2">
                <Sun className="size-4" />
                {tSettings("appearance.light")}
              </span>
              {mounted && theme === "light" ? <Check className="size-4 text-primary" /> : null}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("dark")}
              className="justify-between"
            >
              <span className="flex items-center gap-2">
                <Moon className="size-4" />
                {tSettings("appearance.dark")}
              </span>
              {mounted && theme === "dark" ? <Check className="size-4 text-primary" /> : null}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setTheme("system")}
              className="justify-between"
            >
              <span className="flex items-center gap-2">
                <Monitor className="size-4" />
                {tSettings("appearance.system")}
              </span>
              {mounted && theme === "system" ? <Check className="size-4 text-primary" /> : null}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
