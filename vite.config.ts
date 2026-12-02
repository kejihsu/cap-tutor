import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: path.resolve(__dirname, "client"),
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@hatch/space-sdk/client": path.resolve(__dirname, "client/src/shims/space-sdk.tsx"),
      "@hatch/space-sdk/fields": path.resolve(__dirname, "client/src/shims/space-sdk.tsx"),
      "@hatch/space-sdk": path.resolve(__dirname, "client/src/shims/space-sdk.tsx"),
      "drizzle-orm/sqlite-core": path.resolve(__dirname, "client/src/shims/drizzle-orm.ts"),
      "drizzle-orm": path.resolve(__dirname, "client/src/shims/drizzle-orm.ts"),
    },
  },
  build: {
    outDir: path.resolve(__dirname, "docs"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 5000,
  },
});
