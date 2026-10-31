import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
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
  plugins: [tailwindcss(), react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "../../src"),
      "@customer": path.resolve(__dirname, "./src"),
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
