"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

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
        <TooltipProvider>
          {children}
          <Toaster
            position={direction === "rtl" ? "bottom-left" : "bottom-right"}
            dir={direction}
            richColors
          />
        </TooltipProvider>
      </ThemeProvider>
    </DirectionProvider>
  );
}
