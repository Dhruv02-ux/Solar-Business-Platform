/**
 * Simple in-memory sliding-window rate limiter.
 * Suitable for single-instance deployment and local verification.
 * Note: For multi-region serverless production, swap backing store for Upstash/edge KV.
 */

const buckets = new Map<string, number[]>();

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;
  const existing = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (existing.length >= maxRequests) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, existing);
    return { allowed: false, retryAfterSeconds };
  }

  existing.push(now);
  buckets.set(key, existing);

  // Opportunistic cleanup to bound memory usage
  if (buckets.size > 2000) {
    for (const [k, timestamps] of buckets) {
      if (timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local";
}
