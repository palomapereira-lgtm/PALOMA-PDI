import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * Build da demonstração (`npm run build:demo`): o app inteiro num arquivo só, com a API
 * falsa em memória (src/demo). Tudo vira um único JS e um único CSS, com fontes e imagens
 * embutidas; depois scripts/empacotar-demo.mjs junta tudo num HTML.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  define: {
    // Liga o modo demonstração (VITE_DEMO=true) sem depender de variável de ambiente (funciona em qualquer sistema).
    "import.meta.env.VITE_DEMO": JSON.stringify("true"),
  },
  base: "./",
  publicDir: false,
  build: {
    outDir: "dist-demo",
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: {
      input: fileURLToPath(new URL("./demo.html", import.meta.url)),
      output: { codeSplitting: false },
    },
  },
});
