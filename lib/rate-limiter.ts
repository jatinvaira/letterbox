/**
 * In-memory sliding window rate limiter
 * Limits requests per key to `maxRequests` within `windowMs`.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const bucketMap = new Map<string, RateLimitRecord>();

const DEFAULT_WINDOW_MS = 60 * 1000; // 1 minute
const DEFAULT_MAX_REQUESTS = 10;     // 10 requests per minute

let lastCleanup = Date.now();
function cleanupStaleEntries(now: number, maxWindowMs: number) {
  if (now - lastCleanup < 5 * 60 * 1000) return;
  lastCleanup = now;

  bucketMap.forEach((record, key) => {
    const active = record.timestamps.filter((t) => now - t < maxWindowMs);
    if (active.length === 0) {
      bucketMap.delete(key);
    } else {
      record.timestamps = active;
    }
  });
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number = DEFAULT_MAX_REQUESTS,
  windowMs: number = DEFAULT_WINDOW_MS
): RateLimitResult {
  const now = Date.now();
  cleanupStaleEntries(now, windowMs);

  const cleanKey = key || "unknown";
  const record = bucketMap.get(cleanKey) || { timestamps: [] };
  const recentTimestamps = record.timestamps.filter((t) => now - t < windowMs);

  if (recentTimestamps.length >= maxRequests) {
    const oldestTimestamp = recentTimestamps[0];
    const resetInSeconds = Math.max(
      1,
      Math.ceil((oldestTimestamp + windowMs - now) / 1000)
    );

    bucketMap.set(cleanKey, { timestamps: recentTimestamps });

    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetInSeconds,
    };
  }

  recentTimestamps.push(now);
  bucketMap.set(cleanKey, { timestamps: recentTimestamps });

  const remaining = maxRequests - recentTimestamps.length;
  const resetInSeconds = Math.max(
    1,
    Math.ceil((recentTimestamps[0] + windowMs - now) / 1000)
  );

  return {
    allowed: true,
    limit: maxRequests,
    remaining,
    resetInSeconds,
  };
}

/**
 * Helper to extract client IP from Next.js / Vercel request headers
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;

  const xForwardedFor = headers.get("x-forwarded-for");
  if (xForwardedFor) {
    const firstIp = xForwardedFor.split(",")[0].trim();
    if (firstIp) return firstIp;
  }

  const cfConnectingIp = headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  const xRealIp = headers.get("x-real-ip");
  if (xRealIp) return xRealIp.trim();

  return "127.0.0.1";
}
