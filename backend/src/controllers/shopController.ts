// backend/src/controllers/shopController.ts
// Shop queries and discovery

import { apiSuccess, apiError } from "../utils/response";

export async function getShopsHandler(req: any, res: any) {
  try {
    // In full deployment, queries database/sqlite or Supabase
    // Returning consistent structure matching @mohallashop/shared-types
    return res.status(200).json(apiSuccess([], "Shops fetched"));
  } catch (err: any) {
    return res.status(500).json(apiError(err.message));
  }
}
