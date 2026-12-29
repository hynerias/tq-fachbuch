export interface Bestellung { nr: string; torteId: string; stueck: number; abholtag: string }

export interface BestellRepository {
  speichern(b: Bestellung): Promise<void>;
  finden(nr: string): Promise<Bestellung | undefined>;
  anzahlAm(tag: string): Promise<number>;
}

export function imSpeicher(): BestellRepository {
  const alle = new Map<string, Bestellung>();
  return {
    async speichern(b) { alle.set(b.nr, b); },
    async finden(nr) { return alle.get(nr); },
    async anzahlAm(tag) {
      return [...alle.values()].filter((b) => b.abholtag === tag).length;
    },
  };
}
