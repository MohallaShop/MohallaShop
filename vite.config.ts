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
      tailwindcss(),
      react(),
    ],
    resolve: {
      alias: {
        "@": path.resolve(rootDir, "./src"),
        "@admin": path.resolve(rootDir, "./admin/src"),
        "@mohallashop/shared-types": path.resolve(rootDir, "./packages/shared-types/src/index.ts"),
        "@mohallashop/api-client": path.resolve(rootDir, "./packages/api-client/src/index.ts"),
        "@mohallashop/ui": path.resolve(rootDir, "./packages/ui/src/index.ts"),
      },
    },
    server: {
      host: "localhost",
      port: serverPort,
      strictPort: false,
      https: httpsConfig,
      proxy: {
        "/api": {
          target: "http://localhost:8787",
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
          target: "http://localhost:8787",
          changeOrigin: true,
        },
      },
    },
  };
});
