import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

// Kapitel 14 fragt nach /api/torten. Hier antwortet ein kleiner Ersatz für das Backend.
const TORTEN: Record<string, object[]> = {
  stade: [
    { id: "kirsch", name: "Schwarzwälder Kirsch", cent: 3490 },
    { id: "kaese", name: "Käsesahne", cent: 2990, ausverkauft: true },
  ],
  jork: [{ id: "apfel", name: "Apfel-Streusel", cent: 2400 }],
  // buxtehude fehlt mit Absicht: So sehen Sie, was bei einem Fehler geschieht.
};
const ersatzBackend: Plugin = {
  name: "ersatz-backend",
  configureServer(server) {
    server.middlewares.use("/api/torten", (req, res) => {
      const filiale = new URL(req.url ?? "/", "http://localhost").searchParams.get("filiale") ?? "";
      const torten = TORTEN[filiale];
      res.statusCode = torten ? 200 : 503;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      setTimeout(() => res.end(JSON.stringify(torten ?? { title: "Filiale antwortet nicht" })), 400);
    });
  },
};

export default defineConfig({
  plugins: [react(), ersatzBackend],
  optimizeDeps: { include: ["chart.js/auto"] },   // wird sonst erst beim Klick vorbereitet
});
