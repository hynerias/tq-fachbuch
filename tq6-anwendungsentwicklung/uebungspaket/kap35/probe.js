// Kapitel 35: Drei Kunden gleichzeitig. Welche Zeile gehört zu wem?
import express from "express";
import { log, mitSpur } from "./spur.js";

async function speichern() {
  await new Promise((r) => setTimeout(r, 10));
  log.info({ dauerMs: 11, email: "kundin@shop.example" }, "Bestellung gespeichert");
}
const a = express();
a.use(mitSpur);
a.post("/bestellungen", async (_req, res) => {
  log.info("Bestellung beginnt");
  await speichern();
  res.sendStatus(201);
});
const server = a.listen(0, async () => {
  const adresse = `http://localhost:${server.address().port}/bestellungen`;
  await Promise.all(["aaaa-1111-x", "bbbb-2222-x", "zu kurz!"].map(async (spur) => {
    const antwort = await fetch(adresse, { method: "POST", headers: { "X-Correlation-Id": spur } });
    console.log(`geschickt: ${spur}, benutzt: ${antwort.headers.get("x-correlation-id")}`);
  }));
  server.close();
});
