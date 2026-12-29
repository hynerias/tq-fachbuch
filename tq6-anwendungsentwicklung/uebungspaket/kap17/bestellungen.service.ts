import type { Bestellung, BestellRepository } from "./bestellungen.repository.ts";

export class FachFehler extends Error {
  readonly status: number;
  constructor(status: number, text: string) {
    super(text);
    this.status = status;
  }
}

export function bestellService(repo: BestellRepository, neueNr: () => string) {
  return {
    async aufnehmen(wunsch: Omit<Bestellung, "nr">): Promise<Bestellung> {
      if (await repo.anzahlAm(wunsch.abholtag) >= 40) {
        throw new FachFehler(409, "An diesem Tag ist der Ofen voll.");
      }
      const bestellung = { nr: neueNr(), ...wunsch };
      await repo.speichern(bestellung);
      return bestellung;
    },
    async holen(nr: string): Promise<Bestellung> {
      const b = await repo.finden(nr);
      if (!b) throw new FachFehler(404, "Diese Bestellung kennen wir nicht.");
      return b;
    },
  };
}
