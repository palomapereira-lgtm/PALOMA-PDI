import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Dentro do Docker a API se chama `api`; fora dele, a API fica em http://localhost:4100.
const target = process.env.API_PROXY_TARGET || "http://localhost:4100";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    watch: { usePolling: true },
    proxy: {
      "/api": target,
      "/health": target,
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
