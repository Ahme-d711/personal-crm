export type ActionResult<T = undefined> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
      fieldErrors?: Record<string, string>;
    };

export function normalizeOptionalText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
