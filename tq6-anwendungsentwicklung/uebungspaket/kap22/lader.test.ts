import { expect, test } from "vitest";
import { frage } from "./lader.ts";

test("50 Bestellungen: aus 50 Abfragen wird eine", async () => {
  expect((await frage(false)).abfragen).toBe(50);
  const mit = await frage(true);
  expect(mit.abfragen).toBe(1);
  expect(mit.ergebnis.errors).toBeUndefined();
});
