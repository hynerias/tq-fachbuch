import express from "express";

const version = process.env.VERSION ?? "1";
let bereit = true;

const a = express();
a.set("trust proxy", 1);                       // genau ein Webserver steht davor

a.get("/gesund", (_req, res) => {
  res.status(bereit ? 200 : 503).json({ version, bereit });
});
a.get("/api/ip", (req, res) => {
  res.json({ ip: req.ip, proto: req.protocol });
});
a.post("/api/bestellungen", (_req, res) => {
  setTimeout(() => res.status(201).json({ nr: Date.now(), version }), 80);
});
a.get("/api/strom", (_req, res) => {           // Ereignisse für die Backstube
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
  res.flushHeaders();
  res.write("data: moin\n\n");
});

const server = a.listen(3000, () => console.log("bereit, Fassung", version));

// Feierabend: krank melden, kurz warten, Laufendes beenden
process.on("SIGTERM", () => {
  bereit = false;
  setTimeout(() => server.close(() => process.exit(0)), 3000);
});
