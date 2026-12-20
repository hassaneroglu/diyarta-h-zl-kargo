// Sectorlink (Node.js olmayan statik hosting) derlemesi: `npm run build:sectorlink`
// Çıktı: dist-sectorlink/ → hostingde /demo/ klasörüne yüklenir.
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { CONSENT_DEFAULTS_SCRIPT } from "./src/lib/consent-defaults";

const consentHead = (): Plugin => ({
  name: "consent-defaults-head",
  transformIndexHtml: (html) => html.replace("/*CONSENT_DEFAULTS*/", CONSENT_DEFAULTS_SCRIPT),
});

export default defineConfig({
  base: "/demo/",
  define: { "process.env": "{}", "import.meta.env.VITE_STATIC_SPA": JSON.stringify("1") },
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true, routesDirectory: "./src/routes", generatedRouteTree: "./src/routeTree.gen.ts" }),
    react(),
    tailwindcss(),
    tsconfigPaths(),
    consentHead(),
  ],
  build: { outDir: "dist-sectorlink", emptyOutDir: true },
});
