export type Recht = "preis:aendern" | "bestellung:lesen" | "bestellung:stornieren";
export interface Person { id: string; rolle: string; filiale: string }

const RECHTE: Record<string, Recht[]> = {
  aushilfe:      ["bestellung:lesen"],
  filialleitung: ["bestellung:lesen", "bestellung:stornieren"],
  inhaber:       ["bestellung:lesen", "bestellung:stornieren", "preis:aendern"],
};

export function darf(p: Person, recht: Recht, ding?: { filiale: string }): boolean {
  if (!RECHTE[p.rolle]?.includes(recht)) return false;
  return p.rolle === "inhaber" || ding === undefined || ding.filiale === p.filiale;
}
