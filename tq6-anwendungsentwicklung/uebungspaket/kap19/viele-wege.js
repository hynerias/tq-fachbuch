// Kapitel 19: Zweihundert kleine Wege (N+1) und was ein Index ausmacht
import { verbinden } from "./verbindung.js";

const db = await verbinden();
await db.query(`INSERT INTO bestellung (name, abholtag)
  SELECT 'Kunde ' || i, date '2028-01-01' + (i % 1000) FROM generate_series(1, 300000) AS i`);
await db.query("INSERT INTO position SELECT id, 'kirsch', 1, 3490 FROM bestellung WHERE id <= 5000");
await db.query("ANALYZE bestellung; ANALYZE position");

let start = performance.now();
const { rows } = await db.query("SELECT id FROM bestellung ORDER BY id LIMIT 200");
for (const b of rows) await db.query("SELECT * FROM position WHERE bestellung_id = $1", [b.id]);
console.log(`Schleife: ${rows.length + 1} Abfragen, ${Math.round(performance.now() - start)} ms`);

start = performance.now();
await db.query(`SELECT b.id, p.torte_id, p.stueck
  FROM (SELECT id FROM bestellung ORDER BY id LIMIT 200) b
  JOIN position p ON p.bestellung_id = b.id`);
console.log(`JOIN: 1 Abfrage, ${Math.round(performance.now() - start)} ms`);

async function plan() {
  const { rows } = await db.query(
    "EXPLAIN ANALYZE SELECT * FROM bestellung WHERE abholtag = '2029-03-04'");
  return rows.map((z) => z["QUERY PLAN"].trim()).filter((z) => /Scan|Execution/.test(z)).join("\n  ");
}
console.log(`Ohne Index:\n  ${await plan()}`);
await db.query("CREATE INDEX bestellung_abholtag ON bestellung (abholtag)");
await db.query("ANALYZE bestellung");
console.log(`Mit Index:\n  ${await plan()}`);
await db.end();
