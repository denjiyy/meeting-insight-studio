import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Split large, stable dependencies into their own long-cached chunks.
        manualChunks(id) {
          if (id.includes("/node_modules/")) {
            if (/\/(react|react-dom|react-router|scheduler)\//.test(id)) return "react-vendor";
            if (id.includes("recharts") || id.includes("d3-") || id.includes("victory-vendor"))
              return "charts";
            if (id.includes("framer-motion") || id.includes("motion-dom") || id.includes("motion-utils"))
              return "motion";
          }
        },
      },
    },
  },
});
