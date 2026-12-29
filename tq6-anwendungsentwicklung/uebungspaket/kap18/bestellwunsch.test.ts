import express from "express";
import request from "supertest";
import { expect, test } from "vitest";
import { Bestellwunsch } from "./bestellwunsch.ts";
import { pruefe } from "./pruefe.ts";

const a = express();
a.use(express.json());
a.post("/bestellungen", pruefe(Bestellwunsch), (_req, res) => {
  res.status(201).json(res.locals.daten);
});
const gut = {
  filiale: "stade", abholtag: "2030-09-20", name: "  Ingrid  ",
  positionen: [{ torteId: "kirsch", stueck: 2 }],
};

test("gute Angaben kommen durch, Leerzeichen nicht", async () => {
  const antwort = await request(a).post("/bestellungen").send(gut).expect(201);
  expect(antwort.body.name).toBe("Ingrid");
});

test.each([
  ["minus drei Torten", { positionen: [{ torteId: "kirsch", stueck: -3 }] }, "positionen.0.stueck"],
  ["der 30. Februar", { abholtag: "2030-02-30" }, "abholtag"],
  ["Text statt Zahl", { positionen: [{ torteId: "kirsch", stueck: "2" }] }, "positionen.0.stueck"],
])("%s wird abgelehnt", async (_name, falsch, feld) => {
  const antwort = await request(a).post("/bestellungen").send({ ...gut, ...falsch }).expect(422);
  expect(antwort.body.fehler[0].feld).toBe(feld);
});

test("ein untergeschobener Rabatt wird nicht übersehen", async () => {
  await request(a).post("/bestellungen").send({ ...gut, rabatt: 50 }).expect(422);
});
