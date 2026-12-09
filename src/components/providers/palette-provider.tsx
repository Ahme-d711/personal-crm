"use client";

import * as React from "react";
import {
  DEFAULT_PALETTE,
  isValidPalette,
  PALETTE_STORAGE_KEY,
  type PaletteId,
} from "@/config/themes";

interface PaletteContextValue {
  palette: PaletteId;
  setPalette: (palette: PaletteId) => void;
  mounted: boolean;
}

const PaletteContext = React.createContext<PaletteContextValue | null>(null);

const listeners = new Set<() => void>();

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribePalette(callback: () => void) {
  listeners.add(callback);
  function handleStorage(event: StorageEvent) {
    if (event.key === PALETTE_STORAGE_KEY) {
      callback();
    }
  }
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getClientPaletteSnapshot(): PaletteId {
  try {
    const stored = window.localStorage.getItem(PALETTE_STORAGE_KEY);
    return isValidPalette(stored) ? stored : DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

function getServerPaletteSnapshot(): PaletteId {
  return DEFAULT_PALETTE;
}

const emptySubscribe = () => () => {};

function applyPaletteAttribute(palette: PaletteId) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-palette", palette);
  }
}

export function PaletteProvider({ children }: { children: React.ReactNode }) {
  const palette = React.useSyncExternalStore(
    subscribePalette,
    getClientPaletteSnapshot,
    getServerPaletteSnapshot
  );

  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  React.useEffect(() => {
    applyPaletteAttribute(palette);
  }, [palette]);

  const setPalette = React.useCallback((next: PaletteId) => {
    if (!isValidPalette(next)) return;
    applyPaletteAttribute(next);
    try {
      window.localStorage.setItem(PALETTE_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted environments
    }
    notifyListeners();
  }, []);

  const value = React.useMemo(
    () => ({ palette, setPalette, mounted }),
    [palette, setPalette, mounted]
  );

  return <PaletteContext.Provider value={value}>{children}</PaletteContext.Provider>;
}

export function usePalette(): PaletteContextValue {
  const context = React.useContext(PaletteContext);
  if (!context) {
    throw new Error("usePalette must be used within a PaletteProvider");
  }
  return context;
}
