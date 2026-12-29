import { useState } from "react";
import { createRoot } from "react-dom/client";
import { TortenKarte } from "./TortenKarte.tsx";
import { useTorten } from "./useTorten.ts";
import { DreiAufEinmal } from "./DreiAufEinmal.tsx";

function Uebersicht() {
  const [filiale, setFiliale] = useState("stade");
  const [stueck, setStueck] = useState(0);
  const { torten, fehler } = useTorten(filiale);
  const inDenKorb = () => setStueck((alt) => alt + 1);

  return (
    <main>
      <h1>Torten in {filiale}</h1>
      <label>Filiale{" "}
        <select value={filiale} onChange={(e) => setFiliale(e.target.value)}>
          <option value="buxtehude">buxtehude</option>
          <option value="stade">stade</option>
          <option value="jork">jork</option>
        </select>
      </label>
      <p role="status">Vorgemerkt: {stueck}</p>
      {fehler && <p role="alert">Das hat nicht geklappt: {fehler}</p>}
      {!torten && !fehler && <p>Torten werden geholt …</p>}
      {torten && (
        <ul className="torten">
          {torten.map((torte) => (
            <li key={torte.id}>
              <TortenKarte torte={torte} onVorbestellen={inDenKorb} />
            </li>
          ))}
        </ul>
      )}
      <DreiAufEinmal />
    </main>
  );
}

createRoot(document.querySelector("#app")!).render(<Uebersicht />);
