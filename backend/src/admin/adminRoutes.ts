// backend/src/admin/adminRoutes.ts
import { handleAdminLogin, handleAdminDashboard } from "./adminController";

export async function handleAdminRoutes(pathname: string, method: string, req: any, res: any): Promise<boolean> {
  if (pathname === "/api/v1/admin/auth/login" || pathname === "/api/admin/auth/login") {
    if (method === "POST") {
      await handleAdminLogin(req, res);
      return true;
    }
  }

  if (pathname === "/api/v1/admin/dashboard" || pathname === "/api/admin/dashboard") {
    if (method === "GET") {
      await handleAdminDashboard(req, res);
      return true;
    }
  }

  return false;
}
