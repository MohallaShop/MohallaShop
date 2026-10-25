// backend/src/seller/sellerRoutes.ts
import { handleSellerLogin, handleSellerProducts, handleSellerOrders } from "./sellerController";

export async function handleSellerRoutes(pathname: string, method: string, req: any, res: any): Promise<boolean> {
  if (pathname === "/api/v1/seller/auth/login" || pathname === "/api/seller/auth/login") {
    if (method === "POST") {
      await handleSellerLogin(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/seller/products" || pathname === "/api/seller/products") {
    if (method === "GET") {
      await handleSellerProducts(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/seller/orders" || pathname === "/api/seller/orders") {
    if (method === "GET") {
      await handleSellerOrders(req, res);
      return true;
    }
  }

  return false;
}
