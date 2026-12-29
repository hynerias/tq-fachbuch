import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testMatch: ["kap32/bestellen.spec.ts", "seiten.spec.ts"],
  use: { baseURL: "http://localhost:4173" },
  webServer: [
    { command: "npm run shop", url: "http://localhost:4173/danke?nr=1", reuseExistingServer: true },
    { command: "npm run seiten", url: "http://localhost:5173/", reuseExistingServer: true },
    { command: "npm run kap15 -- --port 5174 --strictPort", url: "http://localhost:5174/", reuseExistingServer: true },
  ],
  projects: [{ name: "handy", use: { ...devices["Pixel 7"] } }],
});
