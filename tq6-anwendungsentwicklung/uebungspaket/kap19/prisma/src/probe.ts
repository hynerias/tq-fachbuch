import { Ausverkauft, bestellen } from "./bestellen.js";
import { db } from "./prisma/db.js";

const tag = "2030-09-28";
const { Torte, Bestand } = db.orm.public;
await Torte.upsert({
  create: { id: "kirsch", name: "Schwarzwälder Kirsch", cent: 3490 },
  update: { cent: 3490 },
});
await Bestand.upsert({ create: { torteId: "kirsch", tag, frei: 1 }, update: { frei: 1 } });

const versuche = await Promise.allSettled(
  Array.from({ length: 10 }, (_, i) => bestellen(`Kunde ${i + 1}`, "kirsch", tag)));
const ausverkauft = versuche.filter((v) => v.status === "rejected" && v.reason instanceof Ausverkauft);
console.log(`${versuche.filter((v) => v.status === "fulfilled").length} verkauft, ${ausverkauft.length} ausverkauft`);

const liste = await db.orm.public.Bestellung
  .where({ abholtag: "2030-09-28" })
  .include("positionen", (p) => p.include("torte", (t) => t.select("name")))
  .orderBy((b) => b.id.asc())
  .limit(50)
  .all();
console.log(JSON.stringify(liste, null, 2));
process.exit();
