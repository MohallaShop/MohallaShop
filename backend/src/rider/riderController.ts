// backend/src/rider/riderController.ts
// Delivery Partner Fleet backend: shifts, order acceptance, pickup, completion OTP

import { apiSuccess, apiError } from "../shared/response";
import { checkRateLimit } from "../shared/rateLimiter";

export async function handleRiderLogin(req: any, res: any) {
  try {
    const { phone } = req.body || {};
    if (!phone) return res.status(400).json(apiError("Phone number is required"));

    const rl = checkRateLimit(`rider:login:${phone}`, 5, 60000);
    if (!rl.allowed) return res.status(429).json(apiError("Too many login attempts"));

    return res.status(200).json(apiSuccess({ status: "otp_sent" }, "Rider OTP challenge sent"));
  } catch (err: any) {
    return res.status(500).json(apiError(err.message));
  }
}

export async function handleRiderOrders(req: any, res: any) {
  return res.status(200).json(apiSuccess([], "Assigned rider orders"));
}
