import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import { randomUUID } from "node:crypto";
import { FachFehler, bestellService } from "./bestellungen.service.ts";
import type { BestellRepository } from "./bestellungen.repository.ts";

const protokoll: RequestHandler = (req, res, next) => {
  const start = performance.now();
  const id = randomUUID();
  res.locals.id = id;
  res.setHeader("X-Request-Id", id);
  res.on("finish", () => {
    const ms = Math.round(performance.now() - start);
    console.log(`${id} ${req.method} ${req.path} ${res.statusCode} ${ms} ms`);
  });
  next();
};

const fehler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  const bekannt = err instanceof FachFehler || (err.expose && err.status < 500);
  if (!bekannt) console.error(res.locals.id, err);
  res.status(bekannt ? err.status : 500).json({
    fehler: err instanceof FachFehler ? err.message
      : bekannt ? "Die Anfrage war nicht lesbar."
      : "Bei uns ist etwas schiefgegangen.",
    vorgang: res.locals.id,
  });
};

export function app(repo: BestellRepository) {
  const service = bestellService(repo, () => randomUUID().slice(0, 8));
  const a = express();
  a.disable("x-powered-by");
  a.use(protokoll);                          // 1. Nummer vergeben, Zeit messen
  a.use(express.json({ limit: "20kb" }));    // 2. Text in Daten verwandeln

  a.post("/bestellungen", async (req, res) => {          // 3. die Controller
    const b = await service.aufnehmen(req.body);
    res.status(201).location(`/bestellungen/${b.nr}`).json(b);
  });
  a.get("/bestellungen/:nr", async (req, res) => {
    res.json(await service.holen(req.params.nr));
  });

  // nur zum Ausprobieren: ein Fehler, der niemanden etwas angeht
  a.get("/kaputt", async () => { throw new Error("Datenbank antwortet nicht"); });

  a.use(fehler);                             // 4. fängt alles, was schiefging
  return a;
}
