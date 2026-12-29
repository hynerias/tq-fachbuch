import { hydrateRoot } from "react-dom/client";
import { TortenSeite } from "./Seite";

const daten = JSON.parse(document.querySelector("#daten")!.textContent!);
hydrateRoot(document.querySelector("#wurzel")!, <TortenSeite torte={daten} />);
