import { useState } from "react";

export interface Torte { slug: string; name: string; cent: number; zutaten: string[] }

export function TortenSeite({ torte }: { torte: Torte }) {
  const [stueck, setStueck] = useState(1);
  return (
    <main>
      <h1>{torte.name}</h1>
      <p>{(torte.cent / 100).toFixed(2).replace(".", ",")} €</p>
      <ul>{torte.zutaten.map((z) => <li key={z}>{z}</li>)}</ul>
      <form action="/bestellung" method="post">
        <input type="hidden" name="torte" value={torte.slug} />
        <button type="button" onClick={() => setStueck((n) => n + 1)}>Noch eine</button>
        <button>{stueck} vorbestellen</button>
      </form>
    </main>
  );
}
