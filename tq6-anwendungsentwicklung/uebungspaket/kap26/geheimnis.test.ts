import { expect, test } from "vitest";
import { ersterFehler, log, notiere } from "./auditlog.ts";
import { lade } from "./einstellungen.ts";
import { entschluesseln, verschluesseln } from "./verschluesseln.ts";

test("Nussallergie: 12 Zeichen werden 40 Byte", () => {
  const paket = verschluesseln("Nussallergie");
  expect(paket.length).toBe(40);
  expect(entschluesseln(paket)).toBe("Nussallergie");
  paket[30]! ^= 1;                                  // ein einziges Bit
  expect(() => entschluesseln(paket)).toThrow();
});
test("das Protokoll verrät, welche Zeile geändert wurde", () => {
  notiere("swantje", "Kundin 4711 angesehen");
  notiere("swantje", "Kundin 4711 geändert");
  notiere("dilara", "Bestellung 212 storniert");
  expect(ersterFehler()).toBe(-1);
  log[1]!.was = "nichts";
  expect(ersterFehler()).toBe(1);
});
test("ohne Schlüssel startet das Programm nicht", () => {
  const gut = { DATABASE_URL: "postgresql://shop@db/shop", ZAHLUNG_SCHLUESSEL: "nur-ein-beispiel-ohne-wert" };
  expect(lade(gut).PORT).toBe(3000);
  expect(() => lade({ DATABASE_URL: gut.DATABASE_URL })).toThrow();
});
