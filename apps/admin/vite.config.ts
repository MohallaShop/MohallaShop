import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  envDir: path.resolve(import.meta.dirname, "../../"),
  base: process.env.VITE_BASE_PATH || (process.env.NODE_ENV === "production" ? "/" : "/admin/"),
  plugins: [
    tailwindcss(),
    react(),
  ] as any,
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(import.meta.dirname, "../../admin/src"),
      "@shared": path.resolve(import.meta.dirname, "../../shared/src"),
    },
  },
  server: {
    port: 8448,
    strictPort: false,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8787",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 8448,
  },
});
