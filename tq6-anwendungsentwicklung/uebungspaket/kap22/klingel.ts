// Kapitel 22: Der Server klingelt (Server-Sent Events)
import express, { type Response } from "express";

const a = express();
const zuhoerer = new Set<Response>();
let nr = 0;

a.get("/v1/filialen/:ort/ereignisse", (req, res) => {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.flushHeaders();
  zuhoerer.add(res);
  req.on("close", () => zuhoerer.delete(res));
});

function melde(daten: object) {
  nr++;
  for (const r of zuhoerer) {
    r.write(`id: ${nr}\nevent: bestellung\ndata: ${JSON.stringify(daten)}\n\n`);
  }
}

a.use(express.static(import.meta.dirname));
a.post("/bestellen", (_req, res) => {
  melde({ torte: "Schwarzwälder Kirsch", um: new Date().toLocaleTimeString("de-DE") });
  res.sendStatus(204);
});
a.listen(53007, () => console.log("http://localhost:53007/pling.html"));
