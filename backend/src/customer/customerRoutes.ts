// backend/src/customer/customerRoutes.ts
import { handleOtpGuard, handleGetShops, handleGetProducts } from "./customerController";

export async function handleCustomerRoutes(pathname: string, method: string, req: any, res: any): Promise<boolean> {
  if (pathname === "/api/v1/customer/otp/guard" || pathname === "/api/v1/auth/otp/guard" || pathname === "/api/auth/otp/guard") {
    if (method === "POST") {
      await handleOtpGuard(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/customer/shops" || pathname === "/api/v1/shops" || pathname === "/api/shops") {
    if (method === "GET") {
      await handleGetShops(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/customer/products" || pathname === "/api/v1/products" || pathname === "/api/products") {
    if (method === "GET") {
      await handleGetProducts(req, res);
      return true;
    }
  }

  return false;
}
