/**
 * In-memory sliding window rate limiter
 * Limits requests per client IP to `maxRequests` within `windowMs`
 */

interface RateLimitRecord {
  timestamps: number[];
}

// Global storage across invocations in the same container/runtime
const ipMap = new Map<string, RateLimitRecord>();

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 10;     // 10 requests per minute

/**
 * Periodically purge stale records every 5 minutes to prevent memory leaks
 */
let lastCleanup = Date.now();
function cleanupStaleEntries(now: number) {
  if (now - lastCleanup < 5 * 60 * 1000) return;
  lastCleanup = now;

  ipMap.forEach((record, ip) => {
    const active = record.timestamps.filter((t) => now - t < WINDOW_MS);
    if (active.length === 0) {
      ipMap.delete(ip);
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

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  cleanupStaleEntries(now);

  const cleanIp = ip || "unknown-ip";
  const record = ipMap.get(cleanIp) || { timestamps: [] };

  // Remove timestamps outside the sliding 60-second window
  const recentTimestamps = record.timestamps.filter((t) => now - t < WINDOW_MS);

  if (recentTimestamps.length >= MAX_REQUESTS) {
    const oldestTimestamp = recentTimestamps[0];
    const resetInSeconds = Math.max(1, Math.ceil((oldestTimestamp + WINDOW_MS - now) / 1000));

    // Update with current filtered timestamps
    ipMap.set(cleanIp, { timestamps: recentTimestamps });

    return {
      allowed: false,
      limit: MAX_REQUESTS,
      remaining: 0,
      resetInSeconds,
    };
  }

  // Record this request
  recentTimestamps.push(now);
  ipMap.set(cleanIp, { timestamps: recentTimestamps });

  const remaining = MAX_REQUESTS - recentTimestamps.length;
  const resetInSeconds = Math.max(1, Math.ceil((recentTimestamps[0] + WINDOW_MS - now) / 1000));

  return {
    allowed: true,
    limit: MAX_REQUESTS,
    remaining,
    resetInSeconds,
  };
}

/**
 * Helper to extract client IP from Next.js / Vercel request headers
 */
export function getClientIp(req: Request): string {
  const headers = req.headers;
  
  // Vercel / Cloudflare / standard proxy headers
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
