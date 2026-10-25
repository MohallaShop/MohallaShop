// backend/src/shared/rateLimiter.ts
// In-memory sliding window rate limiter & brute force protection

const rateLimitStore = new Map<string, number[]>();

export function checkRateLimit(key: string, limit = 10, windowMs = 60000): { allowed: boolean; remaining: number; resetMs: number } {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(key) || []).filter((ts) => now - ts < windowMs);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0];
    const resetMs = windowMs - (now - oldest);
    return { allowed: false, remaining: 0, resetMs };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return { allowed: true, remaining: limit - timestamps.length, resetMs: windowMs };
}
