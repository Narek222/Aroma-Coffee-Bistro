export const DEFAULT_TABLE = "4";
export const MAX_TABLE_LABEL_LENGTH = 12;

/**
 * Normalizes a table label so numbers ("4") and named tables ("VIP-1") can
 * safely be used in URLs, orders, and Telegram messages.
 */
export function sanitizeTableLabel(
  value: unknown,
  fallback: string = DEFAULT_TABLE,
): string {
  if (typeof value !== "string" && typeof value !== "number") return fallback;

  const cleaned = String(value)
    .trim()
    .replace(/^#+/, "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, "-")
    // Latin + Armenian letters, digits, hyphen and underscore only.
    .replace(/[^0-9A-Za-z\u0531-\u0587_-]/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, MAX_TABLE_LABEL_LENGTH);

  return cleaned || fallback;
}

export function buildTableUrl(origin: string, table: string): string {
  const safeTable = sanitizeTableLabel(table, "");
  if (!safeTable) return "";

  const base = origin.replace(/\/+$/, "");
  return `${base}/?table=${encodeURIComponent(safeTable)}`;
}
