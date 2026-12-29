import { randomBytes } from "node:crypto";
import net from "node:net";
import express from "express";
import helmet from "helmet";

// Ausgaben entschärfen
export const maskiere = (t: string) =>
  t.replace(/[&<>"']/g, (z) => `&#${z.charCodeAt(0)};`);

// Antworten mit strengen Regeln
export function erstelleApp() {
  const a = express();
  a.use((req, res, next) => {
    res.locals.nonce = randomBytes(16).toString("base64");   // je Antwort neu
    next();
  });
  a.use(helmet({ contentSecurityPolicy: { useDefaults: false, directives: {
    defaultSrc: ["'self'"],
    scriptSrc:  ["'self'", (_req, res: any) => `'nonce-${res.locals.nonce}'`],
    objectSrc:  ["'none'"],
    baseUri:    ["'none'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
  } } }));

  // Ändernde Anfragen von fremden Seiten ablehnen
  a.use((req, res, next) => {
    const fremd = req.get("Sec-Fetch-Site") === "cross-site";
    if (fremd && !["GET", "HEAD", "OPTIONS"].includes(req.method)) return res.sendStatus(403);
    next();
  });
  a.get("/", (req, res) => {
    const wer = maskiere(String(req.query.name ?? "Gast"));
    res.send(`<!doctype html><title>Gästebuch</title><p>Moin, ${wer}!</p>
      <script nonce="${res.locals.nonce}">console.log("erlaubt")</script>`);
  });
  a.post("/eintrag", (_req, res) => { res.sendStatus(204); });
  return a;
}

// Gegen SSRF: Zeigt die Adresse ins eigene Netz?
const intern = new net.BlockList();
intern.addSubnet("10.0.0.0", 8);
intern.addSubnet("127.0.0.0", 8);
intern.addSubnet("169.254.0.0", 16);
intern.addSubnet("172.16.0.0", 12);
intern.addSubnet("192.168.0.0", 16);
export const istIntern = (ipv4: string) => intern.check(ipv4);
