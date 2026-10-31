import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

const apiProxy = {
  "/api": {
    target: "http://localhost:8787",
    changeOrigin: true,
  },
};

export default defineConfig({
  // Load the shared VITE_* values from the monorepo root (.env.local)
  envDir: path.resolve(__dirname, "../../"),
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "../../src"),
      "@seller": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 8446,
    proxy: apiProxy,
  },
  preview: {
    port: 8446,
    proxy: apiProxy,
  },
});
