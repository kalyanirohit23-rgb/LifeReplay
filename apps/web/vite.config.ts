import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite dev server proxies API calls to the backend so the web app can use
// same-origin relative URLs in development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:4000", changeOrigin: true },
      "/media": { target: "http://localhost:4000", changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
  },
});
