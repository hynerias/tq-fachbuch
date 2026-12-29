// Kapitel 34: Cache-Aside mit Redis, einmal ohne und einmal mit Bündelung
import { createClient } from "redis";

const redis = await createClient({ url: process.env.REDIS_URL ?? "redis://localhost:56379" }).connect();
await redis.del(["v1:angebot", "v2:angebot"]);

let abfragen = 0;
async function ausDatenbank() {
  abfragen++;
  await new Promise((r) => setTimeout(r, 120));
  return [{ id: "kirsch", cent: 3490 }];
}

async function einfach(schluessel) {
  const da = await redis.get(schluessel);
  if (da) return JSON.parse(da);
  const wert = await ausDatenbank();
  await redis.set(schluessel, JSON.stringify(wert), { EX: 60 });
  return wert;
}

const unterwegs = new Map();
export function mitCache(schluessel, sekunden, holen) {
  const laeuft = unterwegs.get(schluessel);
  if (laeuft) return laeuft;                          // jemand holt es schon
  const p = (async () => {
    const da = await redis.get(schluessel);
    if (da) return JSON.parse(da);
    const wert = await holen();
    const ablauf = sekunden + Math.floor(Math.random() * sekunden / 10);
    await redis.set(schluessel, JSON.stringify(wert), { EX: ablauf });
    return wert;
  })().finally(() => unterwegs.delete(schluessel));
  unterwegs.set(schluessel, p);
  return p;
}

await Promise.all(Array.from({ length: 200 }, () => einfach("v1:angebot")));
console.log(`einfach:   200 Besucher, ${abfragen} Abfragen`);
abfragen = 0;
await Promise.all(Array.from({ length: 200 }, () => mitCache("v2:angebot", 60, ausDatenbank)));
console.log(`gebündelt: 200 Besucher, ${abfragen} Abfrage`);
redis.destroy();
