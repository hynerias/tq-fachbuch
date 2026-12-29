import { createContext, use, useReducer, type Dispatch, type ReactNode } from "react";

export interface Position { id: string; stueck: number }
type Aktion =
  | { art: "dazu"; id: string }
  | { art: "menge"; id: string; stueck: number }
  | { art: "leeren" };

export function korbReducer(korb: Position[], aktion: Aktion): Position[] {
  switch (aktion.art) {
    case "dazu": {
      const da = korb.some((p) => p.id === aktion.id);
      return da
        ? korb.map((p) => (p.id === aktion.id ? { ...p, stueck: p.stueck + 1 } : p))
        : [...korb, { id: aktion.id, stueck: 1 }];
    }
    case "menge":
      return korb
        .map((p) => (p.id === aktion.id ? { ...p, stueck: aktion.stueck } : p))
        .filter((p) => p.stueck > 0);
    case "leeren":
      return [];
  }
}

const KorbContext =
  createContext<{ korb: Position[]; tun: Dispatch<Aktion> } | null>(null);

export function KorbProvider({ children }: { children: ReactNode }) {
  const [korb, tun] = useReducer(korbReducer, []);
  return <KorbContext value={{ korb, tun }}>{children}</KorbContext>;
}

export function useKorb() {
  const wert = use(KorbContext);
  if (!wert) throw new Error("useKorb braucht einen KorbProvider darüber.");
  return wert;
}
