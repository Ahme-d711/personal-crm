"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Check, Monitor, Moon, Sun } from "lucide-react";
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

const emptySubscribe = () => () => {};

export function ThemeControls() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const tSettings = useTranslations("settings");
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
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
  );
}
