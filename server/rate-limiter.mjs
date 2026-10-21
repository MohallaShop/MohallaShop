// ==============================================================================
// MohallaShop Server Rate Limiter & Abuse Prevention Engine
// Enforces atomic sliding-window rate limits, 60s OTP cooldowns, and 
// server-side 3-attempt OTP challenge lockouts.
// ==============================================================================

// In-memory sliding window store: key -> [timestamps]
const rateLimitStore = new Map();

// Periodic prune to prevent memory leaks every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of rateLimitStore.entries()) {
    const valid = timestamps.filter(t => now - t < 3600000);
    if (valid.length === 0) {
      rateLimitStore.delete(key);
    } else {
      rateLimitStore.set(key, valid);
    }
  }
}, 5 * 60 * 1000).unref?.();

/**
 * Extract client IP safely respecting reverse proxies (Vercel, Cloudflare, Nginx)
 */
export function getClientIp(request) {
  const forwarded = request.headers["x-forwarded-for"] || request.headers["x-real-ip"];
  if (forwarded) {
    const ip = String(forwarded).split(",")[0].trim();
    if (ip && /^[\w\.:]+$/.test(ip)) return ip;
  }
  return request.socket?.remoteAddress || "127.0.0.1";
}

/**
 * Generic sliding window rate limiter
 * @returns {{ allowed: boolean, remaining: number, retryAfter: number }}
 */
export function checkRateLimit(key, maxRequests = 60, windowMs = 60000) {
  const now = Date.now();
  const windowStart = now - windowMs;
  
  let timestamps = rateLimitStore.get(key) || [];
  timestamps = timestamps.filter(t => t > windowStart);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateLimitStore.set(key, timestamps);
    return {
      allowed: false,
      remaining: 0,
      retryAfter,
    };
  }

  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return {
    allowed: true,
    remaining: maxRequests - timestamps.length,
    retryAfter: 0,
  };
}

/**
 * Pre-configured rate limits
 */
export const LIMIT_CONFIGS = {
  AUTH_LOGIN: { max: parseInt(process.env.RATE_LIMIT_AUTH_MAX || "10", 10), windowMs: 60000 },
  OTP_SEND: { max: 5, windowMs: 15 * 60 * 1000 },
  ORDER_CREATE: { max: 10, windowMs: 60000 },
  SEARCH: { max: 60, windowMs: 60000 },
  PRODUCT_WRITE: { max: 30, windowMs: 60000 },
};

/**
 * Helper to build SQL WHERE clause and parameters according to table schema
 */
function getQueryCondition(table, identifier) {
  if (table === "email_otps") {
    return {
      where: "email = ?",
      params: [String(identifier || "").trim().toLowerCase()],
    };
  }
  if (table === "seller_otps") {
    const idStr = String(identifier || "").trim();
    if (idStr.includes("@")) {
      return {
        where: "mobile = ?",
        params: [idStr.toLowerCase()],
      };
    }
    const rawDigits = idStr.replace(/^\+91/, "").replace(/\D/g, "");
    return {
      where: "mobile = ? OR mobile = ?",
      params: [idStr, rawDigits],
    };
  }
  const isRider = table === "rider_otps";
  const col = isRider ? "phone" : "mobile";
  const idStr = String(identifier || "");
  const rawDigits = idStr.replace(/^\+91/, "").replace(/\D/g, "");
  return {
    where: `${col} = ? OR ${col} = ?`,
    params: [idStr, rawDigits],
  };
}

/**
 * Check if an OTP challenge is currently locked out
 */
export function checkOtpLockout(db, table, identifier) {
  try {
    const q = getQueryCondition(table, identifier);
    const record = db.prepare(`SELECT attempts, locked_until, expires_at FROM ${table} WHERE ${q.where}`).get(...q.params);
    if (!record) return { locked: false, remaining: 3 };

    const now = Date.now();
    const lockedUntil = Number(record.locked_until || 0);
    if (lockedUntil > now) {
      const retryAfter = Math.ceil((lockedUntil - now) / 1000);
      return {
        locked: true,
        remaining: 0,
        retryAfter,
        message: `Maximum 3 OTP attempts exceeded. This challenge is locked. Please try again in ${Math.ceil(retryAfter / 60)} minute(s) or request a new code.`,
      };
    }

    if (Number(record.attempts || 0) >= 3) {
      return {
        locked: true,
        remaining: 0,
        retryAfter: 900,
        message: "Maximum 3 OTP attempts exceeded. This challenge is locked. Please request a new OTP.",
      };
    }

    return {
      locked: false,
      remaining: Math.max(0, 3 - Number(record.attempts || 0)),
    };
  } catch (err) {
    console.warn("checkOtpLockout error:", err.message);
    return { locked: false, remaining: 3 };
  }
}

/**
 * Atomically record a failed verification attempt and lock if threshold (3) reached
 */
export function recordFailedOtpAttempt(db, table, identifier) {
  try {
    const q = getQueryCondition(table, identifier);
    const record = db.prepare(`SELECT attempts FROM ${table} WHERE ${q.where}`).get(...q.params);
    const currentAttempts = Number(record?.attempts || 0) + 1;
    const now = Date.now();

    if (currentAttempts >= 3) {
      const lockoutMs = 15 * 60 * 1000; // 15 minutes lockout
      const lockedUntil = now + lockoutMs;
      db.prepare(`
        UPDATE ${table}
        SET attempts = 3, locked_until = ?, otp = 'LOCKED'
        WHERE ${q.where}
      `).run(lockedUntil, ...q.params);

      return {
        locked: true,
        remaining: 0,
        attempts: 3,
        retryAfter: 900,
        message: "Maximum 3 verification attempts exceeded. For your security, this OTP challenge has been locked for 15 minutes. Please request a new code.",
      };
    }

    db.prepare(`
      UPDATE ${table}
      SET attempts = ?
      WHERE ${q.where}
    `).run(currentAttempts, ...q.params);

    return {
      locked: false,
      remaining: 3 - currentAttempts,
      attempts: currentAttempts,
      retryAfter: 0,
      message: `Invalid verification code. ${3 - currentAttempts} attempt(s) remaining.`,
    };
  } catch (err) {
    console.warn("recordFailedOtpAttempt error:", err.message);
    return { locked: false, remaining: 2, attempts: 1, retryAfter: 0, message: "Invalid verification code." };
  }
}

/**
 * Enforce minimum 60s cooldown between OTP send requests
 */
export function checkOtpResendCooldown(db, table, identifier, cooldownSec = 60) {
  try {
    const q = getQueryCondition(table, identifier);
    const record = db.prepare(`SELECT last_requested_at FROM ${table} WHERE ${q.where}`).get(...q.params);
    if (!record || !record.last_requested_at) return { allowed: true, waitSec: 0 };

    const rawTime = String(record.last_requested_at || "").trim();
    if (!rawTime) return { allowed: true, waitSec: 0 };
    const isoStr = rawTime.includes("T") || rawTime.includes("Z")
      ? rawTime
      : rawTime.replace(" ", "T") + "Z";
    const lastTime = new Date(isoStr).getTime();
    if (isNaN(lastTime)) return { allowed: true, waitSec: 0 };
    const elapsed = Math.floor((Date.now() - lastTime) / 1000);
    if (elapsed >= 0 && elapsed < cooldownSec) {
      const waitSec = cooldownSec - elapsed;
      return {
        allowed: false,
        waitSec,
        message: `Please wait ${waitSec}s before requesting a new verification code.`,
      };
    }
    return { allowed: true, waitSec: 0 };
  } catch (err) {
    return { allowed: true, waitSec: 0 };
  }
}
