import { db } from "./prisma/db.js";

export class Ausverkauft extends Error {}

export async function bestellen(name: string, torteId: string, tag: string) {
  return db.transaction(async (tx) => {
    const { Bestand, Torte, Bestellung, Position } = tx.orm.public;

    const bestand = await Bestand.where({ torteId, tag }).forUpdate().first();
    if (!bestand || bestand.frei < 1) throw new Ausverkauft();
    await Bestand.where({ torteId, tag }).updateFirst({ frei: bestand.frei - 1 });

    const torte = await Torte.first({ id: torteId });
    const bestellung = await Bestellung.create({ name, abholtag: tag });
    await Position.create({
      bestellungId: bestellung.id, torteId, stueck: 1, cent: torte!.cent,
    });
    return bestellung;
  });
}
