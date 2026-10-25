// backend/src/admin/adminController.ts
// Platform Operations & Super Admin Control Center

import { apiSuccess, apiError } from "../shared/response";
import { generateToken } from "../shared/crypto";

export async function handleAdminLogin(req: any, res: any) {
  try {
    const { username, password } = req.body || {};
    const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "Bhanu@8889";

    if (username === "bhanujonwar" && password === adminPass) {
      const token = generateToken(`admin:${Date.now() + 86400000}`);
      return res.status(200).json(apiSuccess({ token, role: "SUPER_ADMIN" }, "Login successful"));
    }

    return res.status(401).json(apiError("Invalid credentials"));
  } catch (err: any) {
    return res.status(500).json(apiError(err.message));
  }
}

export async function handleAdminDashboard(req: any, res: any) {
  return res.status(200).json(apiSuccess({ metrics: { sellers: 10, orders: 120, riders: 15 } }));
}
