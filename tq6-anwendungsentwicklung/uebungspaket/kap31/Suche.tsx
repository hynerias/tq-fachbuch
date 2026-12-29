import { useState, type FormEvent } from "react";

export function Suche() {
  const [treffer, setTreffer] = useState<string[] | null>(null);
  const [fehler, setFehler] = useState(false);

  async function suchen(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(false);
    const wort = String(new FormData(e.currentTarget).get("wort"));
    const antwort = await fetch(`http://shop.test/v1/torten?suche=${encodeURIComponent(wort)}`);
    if (!antwort.ok) return setFehler(true);
    const { daten } = await antwort.json();
    setTreffer(daten.map((t: { name: string }) => t.name));
  }

  return (
    <form onSubmit={suchen}>
      <label>Torte suchen <input name="wort" /></label>
      <button>Suchen</button>
      {fehler && <p role="alert">Die Suche klemmt gerade. Bitte gleich noch einmal.</p>}
      {treffer && <ul>{treffer.map((t) => <li key={t}>{t}</li>)}</ul>}
    </form>
  );
}
