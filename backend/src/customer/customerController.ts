// backend/src/customer/customerController.ts
// Customer backend logic: catalog browsing, cart, checkout, addresses, OTP auth

import { apiSuccess, apiError } from "../shared/response";
import { checkRateLimit } from "../shared/rateLimiter";

export async function handleOtpGuard(req: any, res: any) {
  try {
    const { email, mobile, action } = req.body || {};
    const identifier = String(email || mobile || "").trim().toLowerCase();

    if (!identifier) {
      return res.status(400).json(apiError("Missing email or mobile identifier"));
    }

    if (action === "send") {
      const rl = checkRateLimit(`otp:send:${identifier}`, 1, 60000);
      if (!rl.allowed) {
        res.setHeader("Retry-After", Math.ceil(rl.resetMs / 1000));
        return res.status(429).json({
          allowed: false,
          error: "Please wait 60 seconds before requesting another OTP",
          retryAfter: Math.ceil(rl.resetMs / 1000),
        });
      }
      return res.status(200).json({ allowed: true, message: "OTP challenge initiated" });
    }

    if (action === "fail") {
      const rl = checkRateLimit(`otp:fail:${identifier}`, 3, 900000);
      if (!rl.allowed) {
        return res.status(429).json({
          locked: true,
          remaining: 0,
          error: "Too many failed attempts. Account challenge is locked for 15 minutes.",
        });
      }
      return res.status(200).json({
        locked: false,
        remaining: rl.remaining,
      });
    }

    return res.status(200).json(apiSuccess({ status: "active" }));
  } catch (err: any) {
    return res.status(500).json(apiError(err.message));
  }
}

export async function handleGetShops(req: any, res: any) {
  return res.status(200).json(apiSuccess([], "Shops fetched"));
}

export async function handleGetProducts(req: any, res: any) {
  return res.status(200).json(apiSuccess([], "Products fetched"));
}
