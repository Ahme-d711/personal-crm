import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import arMessages from "../../messages/ar.json";
import enMessages from "../../messages/en.json";
import { DEFAULT_PALETTE, PALETTE_METADATA, PALETTES } from "@/config/themes";
import { DEFAULT_LOCALE, getDirection, isValidLocale, LOCALES } from "@/i18n/config";

function flattenKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      keys.push(...flattenKeys(value as Record<string, unknown>, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

function getValueAtPath(obj: Record<string, unknown>, keyPath: string): unknown {
  return keyPath.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in acc) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

describe("localization completeness and parity", () => {
  it("defaults to Arabic RTL and supports English LTR", () => {
    expect(DEFAULT_LOCALE).toBe("ar");
    expect(LOCALES).toEqual(["ar", "en"]);
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
    expect(isValidLocale("ar")).toBe(true);
    expect(isValidLocale("en")).toBe(true);
    expect(isValidLocale("fr")).toBe(false);
  });

  it("has identical translation keys and non-empty values in ar.json and en.json", () => {
    const arKeys = flattenKeys(arMessages as Record<string, unknown>);
    const enKeys = flattenKeys(enMessages as Record<string, unknown>);

    expect(arKeys).toEqual(enKeys);

    for (const key of arKeys) {
      const arVal = getValueAtPath(arMessages as Record<string, unknown>, key);
      const enVal = getValueAtPath(enMessages as Record<string, unknown>, key);
      expect(typeof arVal, `Arabic key ${key}`).toBe("string");
      expect((arVal as string).trim().length, `Arabic key ${key} empty`).toBeGreaterThan(0);
      expect(typeof enVal, `English key ${key}`).toBe("string");
      expect((enVal as string).trim().length, `English key ${key} empty`).toBeGreaterThan(0);
    }
  });
});

describe("theme system integrity", () => {
  it("defines all four palettes in metadata, translations, and themes.css (light & dark)", () => {
    expect(DEFAULT_PALETTE).toBe("default");
    expect(PALETTES).toEqual(["default", "ocean", "forest", "violet"]);
    expect(PALETTE_METADATA.map((item) => item.id)).toEqual([...PALETTES]);

    const themesCssPath = path.resolve(process.cwd(), "src/styles/themes.css");
    const themesCss = fs.readFileSync(themesCssPath, "utf8");

    for (const meta of PALETTE_METADATA) {
      expect(
        getValueAtPath(arMessages as Record<string, unknown>, meta.translationKey)
      ).toBeTruthy();
      expect(
        getValueAtPath(enMessages as Record<string, unknown>, meta.translationKey)
      ).toBeTruthy();
      expect(themesCss).toContain(`[data-palette="${meta.id}"]`);
      expect(themesCss).toContain(`.dark[data-palette="${meta.id}"]`);
    }
  });
});
