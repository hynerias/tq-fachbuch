import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["kap*/*.test.{js,ts,tsx}"],
    exclude: ["**/*.int.test.ts", "**/node_modules/**"],
    coverage: { provider: "v8", include: ["kap15/korb.tsx", "kap31/*.{ts,tsx}"], reporter: ["text"] },
  },
});
