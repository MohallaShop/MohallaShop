// backend/src/rider/riderRoutes.ts
import { handleRiderLogin, handleRiderOrders } from "./riderController";

export async function handleRiderRoutes(pathname: string, method: string, req: any, res: any): Promise<boolean> {
  if (pathname === "/api/v1/rider/auth/login" || pathname === "/api/rider/auth/login") {
    if (method === "POST") {
      await handleRiderLogin(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/rider/orders" || pathname === "/api/rider/orders") {
    if (method === "GET") {
      await handleRiderOrders(req, res);
      return true;
    }
  }

  return false;
}
