import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Einmal für den Server bauen (--ssr), einmal für den Browser.
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild ? {} : {
    outDir: "dist",
    rolldownOptions: { input: "src/client.tsx", output: { entryFileNames: "client.js" } },
  },
}));
