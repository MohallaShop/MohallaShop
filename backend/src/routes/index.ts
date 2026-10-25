// backend/src/routes/index.ts
// Central route dispatcher delegating to role-based domain routes

import { handleCustomerRoutes } from "../customer/customerRoutes";
import { handleSellerRoutes } from "../seller/sellerRoutes";
import { handleRiderRoutes } from "../rider/riderRoutes";
import { handleAdminRoutes } from "../admin/adminRoutes";

export async function dispatchApiRoutes(pathname: string, method: string, req: any, res: any): Promise<boolean> {
  // 1. Customer API
  if (await handleCustomerRoutes(pathname, method, req, res)) return true;

  // 2. Seller API
  if (await handleSellerRoutes(pathname, method, req, res)) return true;

  // 3. Rider API
  if (await handleRiderRoutes(pathname, method, req, res)) return true;

  // 4. Admin API
  if (await handleAdminRoutes(pathname, method, req, res)) return true;

  return false;
}
