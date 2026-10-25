// backend/src/middleware/auth.ts
// Authentication & authorization middleware for customer, seller, rider, and admin

import { verifyToken } from "../utils/crypto";

export function parseBearerToken(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.substring(7).trim();
}

export function validateRiderSession(token?: string): number | null {
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const [riderIdStr, expStr] = payload.split(":");
  const exp = Number(expStr);
  if (isNaN(exp) || exp < Date.now()) return null;
  const riderId = Number(riderIdStr);
  return !isNaN(riderId) && riderId > 0 ? riderId : null;
}

export function validateAdminSession(token?: string): boolean {
  if (!token) return false;
  const payload = verifyToken(token);
  return Boolean(payload && payload.startsWith("admin:"));
}
