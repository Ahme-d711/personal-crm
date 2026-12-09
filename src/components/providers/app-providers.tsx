"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { PaletteProvider } from "./palette-provider";

interface AppProvidersProps {
  direction: "rtl" | "ltr";
  children: React.ReactNode;
}

export function AppProviders({ direction, children }: AppProvidersProps) {
  return (
    <DirectionProvider direction={direction}>
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <PaletteProvider>
          <TooltipProvider>
            {children}
            <Toaster
              position={direction === "rtl" ? "bottom-left" : "bottom-right"}
              dir={direction}
              richColors
            />
          </TooltipProvider>
        </PaletteProvider>
      </ThemeProvider>
    </DirectionProvider>
  );
}
