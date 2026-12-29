import { expect, test } from "vitest";
import { darf } from "./rechte.ts";

const swantje = { id: "swantje", rolle: "filialleitung", filiale: "stade" };

test.each([
  ["storniert in der eigenen Filiale", swantje, "bestellung:stornieren", { filiale: "stade" }, true],
  ["storniert nicht in Jork", swantje, "bestellung:stornieren", { filiale: "jork" }, false],
  ["ändert keine Preise", swantje, "preis:aendern", undefined, false],
  ["unbekannte Rolle darf nichts", { ...swantje, rolle: "praktikum" }, "bestellung:lesen", undefined, false],
  ["Inhaber überall", { ...swantje, rolle: "inhaber" }, "preis:aendern", { filiale: "jork" }, true],
] as const)("%s", (_name, person, recht, ding, erwartet) => {
  expect(darf(person, recht, ding)).toBe(erwartet);
});
