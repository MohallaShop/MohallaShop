// backend/src/app.ts
// Central Application Handler mounting domain-separated API routes

import http from "node:http";
import { CONFIG } from "./config/env";
import { dispatchApiRoutes } from "./routes/index";
import { apiSuccess, apiError } from "./shared/response";

export function createAppHandler() {
  return async (req: http.IncomingMessage, res: http.ServerResponse) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = url.pathname;
    const method = req.method || "GET";

    // Set CORS headers
    res.setHeader("Access-Control-Allow-Origin", CONFIG.CORS_ORIGIN);
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, X-User-Id, X-Session-Id, x-admin-token"
    );

    if (method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }

    // Read JSON body helper
    let body: any = {};
    if (["POST", "PUT", "PATCH"].includes(method)) {
      let raw = "";
      for await (const chunk of req) raw += chunk;
      if (raw.trim()) {
        try {
          body = JSON.parse(raw);
        } catch {
          body = {};
        }
      }
    }
    (req as any).body = body;

    // Response helper functions
    const sendJson = (status: number, json: any) => {
      res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(json));
    };
    (res as any).status = (s: number) => ({
      json: (j: any) => sendJson(s, j),
    });

    // ─── HEALTH CHECK ────────────────────────────────────────────────────────
    if (pathname === "/api/health" || pathname === "/api/v1/health") {
      return sendJson(200, apiSuccess({ status: "healthy", timestamp: new Date().toISOString() }));
    }

    // ─── DOMAIN DISPATCHER (Customer, Seller, Rider, Admin) ───────────────────
    const handled = await dispatchApiRoutes(pathname, method, req, res);
    if (handled) return;

    // Fallback 404
    return sendJson(404, apiError(`Route not found: ${method} ${pathname}`));
  };
}
