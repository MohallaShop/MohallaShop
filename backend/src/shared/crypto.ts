// backend/src/shared/crypto.ts
// Cryptographic token and OTP verification utilities

import crypto from "node:crypto";
import process from "node:process";

const JWT_SECRET = process.env.JWT_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "mohallashop-secret-key-prod";

export function hashOtp(otp: string): string {
  return crypto.createHash("sha256").update(String(otp).trim()).digest("hex");
}

export function verifyOtpHash(inputOtp: string, storedHash: string): boolean {
  if (!inputOtp || !storedHash) return false;
  const inputHash = hashOtp(inputOtp);
  if (inputHash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(Buffer.from(inputHash), Buffer.from(storedHash));
}

export function generateToken(payload: string): string {
  const hmac = crypto.createHmac("sha256", JWT_SECRET).update(payload).digest("hex");
  return Buffer.from(`${payload}:${hmac}`).toString("base64url");
}

export function verifyToken(token: string): string | null {
  try {
    if (!token) return null;
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const lastColon = decoded.lastIndexOf(":");
    if (lastColon === -1) return null;
    const payload = decoded.substring(0, lastColon);
    const sig = decoded.substring(lastColon + 1);
    const expected = crypto.createHmac("sha256", JWT_SECRET).update(payload).digest("hex");
    if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return payload;
    }
    return null;
  } catch {
    return null;
  }
}
