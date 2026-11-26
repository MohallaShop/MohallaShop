import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import path from "node:path";

// MohallShop - Hyper-local Quick Commerce Platform
export default defineConfig(({ mode }) => {
  const isDev = mode === "development";
  const rootDir = import.meta.dirname || path.resolve(".");

  // Optional local HTTPS certificates
  const certFile = path.resolve(rootDir, ".cert/localhost.pem");
  const keyFile = path.resolve(rootDir, ".cert/localhost-key.pem");
  const hasHttpsCerts = fs.existsSync(certFile) && fs.existsSync(keyFile);
  const useHttps = process.env.HTTPS === "true" && hasHttpsCerts;
  const httpsConfig = useHttps
    ? {
        cert: fs.readFileSync(certFile),
        key: fs.readFileSync(keyFile),
      }
    : undefined;

  const defaultPort = 8444;
  const serverPort = parseInt(process.env.PORT || String(defaultPort), 10);

  return {
    build: {
      sourcemap: isDev ? "inline" : false,
      minify: !isDev,
    },
    plugins: [
      {
        name: "role-page-entry",
        configureServer(server) {
          server.middlewares.use((request, _response, next) => {
            // Role directories contain standalone HTML files; use the host switch for app routes.
            if (request.headers.accept?.includes("text/html") && /^\/(admin|seller|rider)(\/|\?|$)/.test(request.url || "")) {
              request.url = "/index.html";
            }
            next();
          });
        },
      },
      tailwindcss(),
      react(),
    ],
    resolve: {
      dedupe: ["react", "react-dom"],
      alias: {
        "@": path.resolve(rootDir, "./customer/src"),
        "@customer": path.resolve(rootDir, "./customer/src"),
        "@seller": path.resolve(rootDir, "./seller/src"),
        "@rider": path.resolve(rootDir, "./rider/src"),
        "@admin": path.resolve(rootDir, "./admin/src"),
        "@shared": path.resolve(rootDir, "./shared/src"),
      },
    },
    server: {
      host: true,
      port: serverPort,
      strictPort: false,
      https: httpsConfig,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8787",
          changeOrigin: true,
        },
      },
    },
    preview: {
      host: "localhost",
      port: serverPort,
      https: httpsConfig,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8787",
          changeOrigin: true,
        },
      },
    },
  };
});
