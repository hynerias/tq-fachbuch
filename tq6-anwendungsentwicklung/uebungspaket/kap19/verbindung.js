import { readFile } from "node:fs/promises";
import pg from "pg";

const adresse = process.env.DATABASE_URL
  ?? "postgresql://postgres:nur-zum-ueben@localhost:55432/postgres";

// legt die Tabellen neu an und liefert den Vorrat an Verbindungen
export async function verbinden() {
  const db = new pg.Pool({ connectionString: adresse, max: 10, connectionTimeoutMillis: 3000 });
  await db.query(await readFile(new URL("schema.sql", import.meta.url), "utf8"));
  return db;
}
