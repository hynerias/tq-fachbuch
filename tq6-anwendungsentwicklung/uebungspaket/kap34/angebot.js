// Kapitel 34: ein langsames Angebot, damit sich der Zwischenspeicher lohnt
import express from "express";

let gefragt = 0;
const a = express();
a.get("/angebot", async (_req, res) => {
  gefragt++;
  await new Promise((r) => setTimeout(r, 120));          // so lange braucht die Datenbank
  res.set("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=60")
    .json({ torte: "Schwarzwälder Kirsch", gefragt });
});
a.get("/korb", (_req, res) => {
  gefragt++;
  res.set("Cache-Control", "private, no-store").json({ gefragt });
});
a.listen(4180, () => console.log("bereit"));
