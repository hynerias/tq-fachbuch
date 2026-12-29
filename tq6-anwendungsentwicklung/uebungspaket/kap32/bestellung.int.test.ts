import { PostgreSqlContainer, type StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import { Pool } from "pg";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { erstelleApp } from "./bestellung.ts";

let container: StartedPostgreSqlContainer;
let db: Pool;

beforeAll(async () => {
  container = await new PostgreSqlContainer("docker.io/library/postgres:18-alpine").start();
  db = new Pool({ connectionString: container.getConnectionUri() });
  await db.query("CREATE TABLE bestand (torte text PRIMARY KEY, frei int)");
}, 60_000);
afterAll(async () => { await db.end(); await container.stop(); });
beforeEach(() =>
  db.query("TRUNCATE bestand; INSERT INTO bestand VALUES ('kirsch', 1)"));

test("zehn wollen die letzte Torte, einer bekommt sie", async () => {
  const app = erstelleApp(db);
  const antworten = await Promise.all(Array.from({ length: 10 }, () =>
    request(app).post("/v1/bestellungen").send({ torte: "kirsch", stueck: 1 })));
  const codes = antworten.map((a) => a.status).sort();
  expect(codes).toEqual([201, ...Array(9).fill(409)]);
});
