import { NextResponse } from "next/server";

export const RATE_LIMIT_MESSAGE =
  "Շատ հաճախակի հարցումներ։ Խնդրում ենք փորձել 1 րոպե անց։";

export interface RateLimitOptions {
  /** Maximum number of requests allowed inside the window. */
  limit: number;
  /** Window size in milliseconds. Defaults to one minute. */
  windowMs?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
}

interface RateLimitEntry {
  hits: number[];
  lastSeen: number;
}

interface RateLimitGlobal {
  __aromaRateLimitStore?: Map<string, RateLimitEntry>;
}

const DEFAULT_WINDOW_MS = 60_000;
const PRUNE_INTERVAL_MS = 60_000;
const ENTRY_TTL_MS = 10 * 60_000;

const globalStore = globalThis as typeof globalThis & RateLimitGlobal;
const store =
  globalStore.__aromaRateLimitStore ??
  (globalStore.__aromaRateLimitStore = new Map<string, RateLimitEntry>());

let lastPrune = 0;

function prune(now: number) {
  if (now - lastPrune < PRUNE_INTERVAL_MS) return;
  lastPrune = now;

  for (const [key, entry] of store) {
    if (now - entry.lastSeen > ENTRY_TTL_MS) store.delete(key);
  }
}

function normalizeIp(value: string) {
  let ip = value.trim().replace(/^"+|"+$/g, "");

  if (ip.startsWith("[")) {
    // Bracketed IPv6, possibly with a port: [::1]:3000
    const closing = ip.indexOf("]");
    if (closing !== -1) ip = ip.slice(1, closing);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(ip)) {
    // IPv4 with a port: 203.0.113.7:54321
    ip = ip.slice(0, ip.lastIndexOf(":"));
  }

  return ip.toLowerCase() || "unknown";
}

/**
 * Resolves the caller IP from the proxy headers used in production. The
 * fallback is shared by direct/local requests, which is acceptable for a
 * demo deployment behind Vercel/NGINX.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return normalizeIp(first);
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return normalizeIp(realIp);

  return "unknown";
}

/** Sliding-window rate limit check for a named bucket + client IP. */
export function checkRateLimit(
  request: Request,
  bucket: string,
  options: RateLimitOptions,
): RateLimitResult {
  const limit = Math.max(1, Math.floor(options.limit));
  const windowMs = Math.max(1_000, options.windowMs ?? DEFAULT_WINDOW_MS);
  const now = Date.now();
  const key = `${bucket}:${getClientIp(request)}`;

  prune(now);

  const entry = store.get(key) ?? { hits: [], lastSeen: now };
  entry.hits = entry.hits.filter((hit) => now - hit < windowMs);
  entry.lastSeen = now;

  const allowed = entry.hits.length < limit;
  if (allowed) entry.hits.push(now);
  store.set(key, entry);

  const oldest = entry.hits[0] ?? now;
  const retryAfterMs = allowed ? 0 : Math.max(0, windowMs - (now - oldest));

  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - entry.hits.length),
    retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
  };
}

export function rateLimitResponse(result: RateLimitResult) {
  return NextResponse.json(
    { error: RATE_LIMIT_MESSAGE },
    {
      status: 429,
      headers: {
        "Retry-After": String(result.retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining),
      },
    },
  );
}

/**
 * Convenience wrapper for route handlers: returns a ready 429 response when
 * the caller exceeded the bucket, otherwise `null`.
 */
export function enforceRateLimit(
  request: Request,
  bucket: string,
  options: RateLimitOptions,
): NextResponse | null {
  const result = checkRateLimit(request, bucket, options);
  return result.allowed ? null : rateLimitResponse(result);
}
