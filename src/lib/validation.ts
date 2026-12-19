const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Collapses all whitespace (including newlines) into single spaces. */
export function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * Removes script/style blocks, HTML tags and HTML entities so free-form text
 * cannot smuggle markup into Telegram messages or the database.
 */
export function stripMarkup(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:[a-z][a-z0-9]{1,31}|#\d{1,7}|#x[0-9a-f]{1,6});/gi, " ")
    .replace(/[\u0000-\u001f\u007f]/g, " ");
}

/** Sanitizes free-form text and caps it to `maxLength` characters. */
export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return oneLine(stripMarkup(value)).slice(0, maxLength).trim();
}

/** True when `value` is a canonical UUID (versions 1-8). */
export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}
