import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

const apiProxy = {
  "/api": {
    target: "http://127.0.0.1:8787",
    changeOrigin: true,
  },
};

export default defineConfig({
  // Load the shared VITE_* values from the monorepo root (.env.local)
  envDir: path.resolve(import.meta.dirname, "../../"),
  plugins: [tailwindcss(), react()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@": path.resolve(import.meta.dirname, "../../customer/src"),
      "@customer": path.resolve(import.meta.dirname, "../../customer/src"),
      "@shared": path.resolve(import.meta.dirname, "../../shared/src"),
    },
  },
  server: {
    host: true,
    port: 8444,
    proxy: apiProxy,
  },
  preview: {
    port: 8444,
    proxy: apiProxy,
  },
});
