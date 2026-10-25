// backend/src/seller/sellerController.ts
// Merchant / Seller backend logic: KYC onboarding, store management, inventory, orders

import { apiSuccess, apiError } from "../shared/response";
import { checkRateLimit } from "../shared/rateLimiter";

export async function handleSellerLogin(req: any, res: any) {
  try {
    const { mobile } = req.body || {};
    if (!mobile) return res.status(400).json(apiError("Mobile number is required"));

    const rl = checkRateLimit(`seller:login:${mobile}`, 5, 60000);
    if (!rl.allowed) return res.status(429).json(apiError("Too many seller login attempts"));

    return res.status(200).json(apiSuccess({ status: "otp_sent" }, "Seller OTP challenge generated"));
  } catch (err: any) {
    return res.status(500).json(apiError(err.message));
  }
}

export async function handleSellerProducts(req: any, res: any) {
  return res.status(200).json(apiSuccess([], "Seller products"));
}

export async function handleSellerOrders(req: any, res: any) {
  return res.status(200).json(apiSuccess([], "Seller orders"));
}
