export interface Torte {
  readonly id: string;     // wird nach dem Anlegen nicht mehr geändert
  name: string;
  cent: number;
  vegan?: boolean;         // darf fehlen
}

export type Status = "aufgenommen" | "gebacken" | "abholbereit" | "abgeholt";

export function naechster(status: Status): Status | null {
  switch (status) {
    case "aufgenommen": return "gebacken";
    case "gebacken": return "abholbereit";
    case "abholbereit": return "abgeholt";
    case "abgeholt": return null;
  }
}

export type Laden<T> =
  | { art: "laedt" }
  | { art: "fehler"; meldung: string }
  | { art: "da"; daten: T };

export function anzeige(zustand: Laden<Torte[]>): string {
  switch (zustand.art) {
    case "laedt": return "Torten werden geholt …";
    case "fehler": return `Das hat nicht geklappt: ${zustand.meldung}`;
    case "da": return `${zustand.daten.length} Torten`;
  }
}
