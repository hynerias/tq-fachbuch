import type { Torte } from "./typen.ts";

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

interface KartenProps {
  torte: Torte;
  onVorbestellen: (id: string) => void;
}

export function TortenKarte({ torte, onVorbestellen }: KartenProps) {
  return (
    <article className="karte">
      <h2>{torte.name}</h2>
      <p>{euro.format(torte.cent / 100)}</p>
      {torte.ausverkauft
        ? <p>Heute ausverkauft</p>
        : <button type="button" onClick={() => onVorbestellen(torte.id)}>
            {torte.name} vorbestellen
          </button>}
    </article>
  );
}
