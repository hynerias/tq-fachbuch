import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// eigener Zwischenspeicher, damit dieser Server und "npm run seiten" zugleich laufen können
export default defineConfig({ plugins: [react()], cacheDir: "../node_modules/.vite-kap15" });
