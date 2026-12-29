import request from "supertest";
import { expect, test } from "vitest";
import { erstelleApi } from "./api.ts";

test("blättern: sieben Torten auf drei Seiten, keine doppelt", async () => {
  const a = erstelleApi();
  const ids: string[] = [];
  let naechste: string | null = null;
  let seiten = 0;
  do {
    const { body } = await request(a).get("/v1/torten")
      .query({ limit: 3, ...(naechste && { nach: naechste }) });
    ids.push(...body.daten.map((t: { id: string }) => t.id));
    naechste = body.naechste;
    seiten++;
  } while (naechste);
  expect(seiten).toBe(3);
  expect(new Set(ids).size).toBe(7);
});

test("zweimal gedrückt ist einmal bestellt", async () => {
  const a = erstelleApi();
  const bestelle = (schluessel: string, stueck: number) => request(a)
    .post("/v1/bestellungen").set("Idempotency-Key", schluessel).send({ torte: "t1", stueck });
  const [eins, zwei] = await Promise.all([bestelle("abc", 1), bestelle("abc", 1)]);
  expect(eins.body).toEqual(zwei.body);
  expect((await bestelle("abc", 2)).status).toBe(422);
  expect((await bestelle("xyz", 1)).body.nr).toBe(eins.body.nr + 1);
});

test("wer mit altem Stand ändert, bekommt 412", async () => {
  const a = erstelleApi();
  const { headers } = await request(a).get("/v1/torten/t1");
  const aendere = (cent: number) => request(a)
    .patch("/v1/torten/t1").set("If-Match", headers.etag!).send({ cent });
  expect((await aendere(3600)).status).toBe(200);
  expect((await aendere(3700)).status).toBe(412);
});

test("unbekannte Torte: 404 als Problem Details", async () => {
  const antwort = await request(erstelleApi()).get("/v1/torten/xx").expect(404);
  expect(antwort.type).toBe("application/problem+json");
});
