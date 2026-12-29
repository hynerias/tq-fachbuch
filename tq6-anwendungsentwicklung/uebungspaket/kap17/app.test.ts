import request from "supertest";
import { beforeEach, expect, test, vi } from "vitest";
import { app } from "./app.ts";
import { imSpeicher } from "./bestellungen.repository.ts";

const wunsch = { torteId: "kirsch", stueck: 1, abholtag: "2030-09-06" };
beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

test("aufnehmen und wiederfinden", async () => {
  const a = app(imSpeicher());
  const neu = await request(a).post("/bestellungen").send(wunsch).expect(201);
  const da = await request(a).get(neu.headers.location!).expect(200);
  expect(da.body).toEqual({ nr: neu.body.nr, ...wunsch });
});

test("unbekannte Nummer ergibt 404, unlesbares JSON 400", async () => {
  const a = app(imSpeicher());
  await request(a).get("/bestellungen/gibtsnicht").expect(404);
  await request(a).post("/bestellungen").type("json").send("{kaputt").expect(400);
});

test("die einundvierzigste Bestellung passt nicht mehr in den Ofen", async () => {
  const a = app(imSpeicher());
  for (let i = 0; i < 40; i++) await request(a).post("/bestellungen").send(wunsch).expect(201);
  await request(a).post("/bestellungen").send(wunsch).expect(409);
});

test("innere Fehler bleiben innen", async () => {
  const antwort = await request(app(imSpeicher())).get("/kaputt").expect(500);
  expect(JSON.stringify(antwort.body)).not.toContain("Datenbank");
  expect(antwort.body.vorgang).toBe(antwort.headers["x-request-id"]);
});
