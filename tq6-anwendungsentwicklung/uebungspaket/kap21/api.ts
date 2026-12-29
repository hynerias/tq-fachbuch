import { createHash } from "node:crypto";
import express, { type Response } from "express";

export interface Torte { id: string; name: string; cent: number; vegan: boolean }

export function problem(res: Response, status: number, titel: string, mehr: object = {}) {
  res.status(status).type("application/problem+json")
    .json({ type: "about:blank", title: titel, status, ...mehr });
}

const etag = (t: Torte) =>
  `"${createHash("sha256").update(JSON.stringify(t)).digest("hex").slice(0, 16)}"`;

export function erstelleApi() {
  const torten: Torte[] = Array.from({ length: 7 }, (_, i) => ({
    id: `t${i + 1}`, name: `Torte ${i + 1}`, cent: 3000 + i * 100, vegan: i % 2 === 0,
  }));
  const erledigt = new Map<string, { abdruck: string; antwort: Promise<object> }>();
  let nr = 0;
  async function bestellungAnlegen(wunsch: object) {
    await new Promise((fertig) => setTimeout(fertig, 50));    // so langsam wie eine Datenbank
    return { nr: ++nr, ...wunsch };
  }

  const a = express();
  a.use(express.json({ limit: "20kb" }));

  // Blättern mit Zeiger
  a.get("/v1/torten", (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const nach = req.query.nach
      ? Buffer.from(String(req.query.nach), "base64url").toString() : "";
    const seite = torten
      .filter((t) => t.id > nach && (req.query.vegan !== "ja" || t.vegan))
      .slice(0, limit + 1);                      // einen mehr holen
    const daten = seite.slice(0, limit);
    res.json({
      daten,
      naechste: seite.length > limit
        ? Buffer.from(daten.at(-1)!.id).toString("base64url") : null,
    });
  });

  a.get("/v1/torten/:id", (req, res) => {
    const t = torten.find((x) => x.id === req.params.id);
    if (!t) {
      return problem(res, 404, "Diese Torte gibt es nicht.", {
        detail: "Vielleicht war sie nur im Sommer im Angebot.",
        instance: req.originalUrl,
      });
    }
    res.set("ETag", etag(t)).json(t);
  });

  // Ändern nur, wenn niemand schneller war
  a.patch("/v1/torten/:id", (req, res) => {
    const t = torten.find((x) => x.id === req.params.id);
    if (!t) return problem(res, 404, "Diese Torte gibt es nicht.");
    if (req.get("If-Match") !== etag(t)) {
      return problem(res, 412, "Jemand war schneller. Bitte neu laden.");
    }
    t.cent = Number(req.body.cent);
    res.set("ETag", etag(t)).json(t);
  });

  // Bestellen mit Schlüssel
  a.post("/v1/bestellungen", async (req, res) => {
    const schluessel = req.get("Idempotency-Key");
    if (!schluessel) return problem(res, 400, "Der Kopf Idempotency-Key fehlt.");
    const abdruck = createHash("sha256").update(JSON.stringify(req.body)).digest("hex");

    const vorher = erledigt.get(schluessel);
    if (vorher && vorher.abdruck !== abdruck) {
      return problem(res, 422, "Dieser Schlüssel gehört zu einer anderen Bestellung.");
    }
    const antwort = vorher?.antwort ?? bestellungAnlegen(req.body);
    if (!vorher) erledigt.set(schluessel, { abdruck, antwort });
    res.status(201).json(await antwort);
  });

  return a;
}
