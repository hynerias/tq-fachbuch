import { useState } from "react";

// Rechenbeispiel aus Kapitel 14: Dreimal eins ist eins. Oder drei.
export function DreiAufEinmal() {
  const [stueck, setStueck] = useState(0);
  const fassungA = () => {
    setStueck(stueck + 1);
    setStueck(stueck + 1);
    setStueck(stueck + 1);
  };
  const fassungB = () => {
    setStueck((alt) => alt + 1);
    setStueck((alt) => alt + 1);
    setStueck((alt) => alt + 1);
  };
  return (
    <section>
      <h2>Drei auf einmal</h2>
      <p>Menge: <output>{stueck}</output></p>
      <button type="button" onClick={fassungA}>Fassung A</button>{" "}
      <button type="button" onClick={fassungB}>Fassung B</button>
    </section>
  );
}
