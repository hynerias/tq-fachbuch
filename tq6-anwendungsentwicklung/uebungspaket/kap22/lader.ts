// Kapitel 22: Das N+1-Problem, einmal ohne und einmal mit DataLoader
import { readFileSync } from "node:fs";
import DataLoader from "dataloader";
import { buildSchema, graphql } from "graphql";

interface Torte { id: string; name: string; cent: number }
const lies = (name: string) => readFileSync(new URL(name, import.meta.url), "utf8");
const schema = buildSchema(lies("schema.graphql"));

const TORTEN: Torte[] = [
  { id: "kirsch", name: "Schwarzwälder Kirsch", cent: 3490 },
  { id: "kaese", name: "Käsesahne", cent: 2990 },
];
const BESTELLUNGEN = Array.from({ length: 50 }, (_, i) => ({
  nr: i + 1, abholtag: "2030-11-08", stueck: 1, torteId: i % 2 ? "kirsch" : "kaese",
}));

export async function frage(mitLader: boolean) {
  let abfragen = 0;
  const repo = {
    async tortenMitIds(ids: readonly string[]) {
      abfragen++;
      return TORTEN.filter((t) => ids.includes(t.id));
    },
  };
  async function tortenHolen(ids: readonly string[]) {
    const gefunden = await repo.tortenMitIds(ids);          // eine Abfrage für alle
    return ids.map((id) => gefunden.find((t) => t.id === id)!);  // gleiche Reihenfolge
  }
  const lader = new DataLoader(tortenHolen);     // je Anfrage ein neuer
  const torte = (id: string) =>
    mitLader ? lader.load(id) : tortenHolen([id]).then((t) => t[0]);

  const rootValue = {
    bestellungen: ({ erste }: { erste: number }) => BESTELLUNGEN.slice(0, erste).map((b) => ({
      nr: b.nr, abholtag: b.abholtag,
      positionen: [{ stueck: b.stueck, torte: () => torte(b.torteId) }],
    })),
  };
  const ergebnis = await graphql({ schema, source: lies("frage.graphql"), rootValue });
  return { abfragen, ergebnis };
}

if (import.meta.main) {
  console.log("ohne DataLoader:", (await frage(false)).abfragen, "Abfragen nach Torten");
  console.log("mit DataLoader: ", (await frage(true)).abfragen, "Abfrage nach Torten");
}
