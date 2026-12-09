export const PALETTES = ["default", "ocean", "forest", "violet"] as const;

export type PaletteId = (typeof PALETTES)[number];

export const DEFAULT_PALETTE: PaletteId = "default";

export const PALETTE_STORAGE_KEY = "personal-crm-palette";

export interface PaletteMeta {
  id: PaletteId;
  translationKey: `themes.${PaletteId}`;
  descriptionKey: `themes.${PaletteId}Description`;
}

export const PALETTE_METADATA: readonly PaletteMeta[] = [
  {
    id: "default",
    translationKey: "themes.default",
    descriptionKey: "themes.defaultDescription",
  },
  {
    id: "ocean",
    translationKey: "themes.ocean",
    descriptionKey: "themes.oceanDescription",
  },
  {
    id: "forest",
    translationKey: "themes.forest",
    descriptionKey: "themes.forestDescription",
  },
  {
    id: "violet",
    translationKey: "themes.violet",
    descriptionKey: "themes.violetDescription",
  },
] as const;

export function isValidPalette(value: unknown): value is PaletteId {
  return typeof value === "string" && (PALETTES as readonly string[]).includes(value);
}
