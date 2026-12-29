import { expect, test } from "vitest";
import { anzeige, naechster } from "./torte.ts";

test("nach dem Backen kommt das Abholen", () => {
  expect(naechster("gebacken")).toBe("abholbereit");
  expect(naechster("abgeholt")).toBeNull();
});
test("jeder Zustand hat seinen Satz", () => {
  expect(anzeige({ art: "da", daten: [] })).toBe("0 Torten");
  expect(anzeige({ art: "fehler", meldung: "kein Netz" })).toContain("kein Netz");
});
