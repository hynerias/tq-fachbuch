// Kapitel 19: Eine Torte, zehn Käufer. Erst falsch, dann richtig.
import { verbinden } from "./verbindung.js";

const db = await verbinden();
const TAG = "2030-09-28";
const pause = (ms) => new Promise((fertig) => setTimeout(fertig, ms));

async function erstSchauen(name) {
  const { rows } = await db.query(
    "SELECT frei FROM bestand WHERE torte_id = 'kirsch' AND tag = $1", [TAG]);
  if (rows[0].frei < 1) return false;
  await pause(200);                                  // in dieser Lücke schauen auch andere
  await db.query("UPDATE bestand SET frei = $1 WHERE torte_id = 'kirsch' AND tag = $2",
    [rows[0].frei - 1, TAG]);
  await db.query("INSERT INTO bestellung (name, abholtag) VALUES ($1, $2)", [name, TAG]);
  return true;
}

async function inEinemZug(name) {
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    const { rowCount } = await c.query(`
      UPDATE bestand SET frei = frei - 1
      WHERE torte_id = $1 AND tag = $2 AND frei >= 1;
    `, ["kirsch", TAG]);
    if (rowCount === 0) { await c.query("ROLLBACK"); return false; }
    await pause(20);
    await c.query("INSERT INTO bestellung (name, abholtag) VALUES ($1, $2)", [name, TAG]);
    await c.query("COMMIT");
    return true;
  } catch (fehler) {
    await c.query("ROLLBACK");
    throw fehler;
  } finally {
    c.release();
  }
}

for (const kaufen of [erstSchauen, inEinemZug]) {
  await db.query("TRUNCATE bestand, bestellung CASCADE");
  await db.query("INSERT INTO bestand VALUES ('kirsch', $1, 1)", [TAG]);
  const kaeufer = Array.from({ length: 10 }, (_, i) => kaufen(`Kunde ${i + 1}`));
  const verkauft = (await Promise.all(kaeufer)).filter(Boolean).length;
  console.log(`${kaufen.name}: 1 Torte, ${verkauft}-mal verkauft`);
}
await db.end();
