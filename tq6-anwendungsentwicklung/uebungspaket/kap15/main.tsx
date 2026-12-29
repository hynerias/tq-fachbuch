import { createRoot } from "react-dom/client";
import {
  createBrowserRouter, Link, Outlet, RouterProvider, useParams, useSearchParams,
} from "react-router";
import { KorbProvider, useKorb } from "./korb.tsx";

const TORTEN = [
  { id: "schwarzwaelder-kirsch", name: "Schwarzwälder Kirsch", vegan: false },
  { id: "butterkuchen", name: "Butterkuchen", vegan: false },
  { id: "apfel-streusel", name: "Apfel-Streusel", vegan: true },
];

const router = createBrowserRouter([
  { element: <Rahmen />, children: [
    { path: "/torten", element: <Uebersicht /> },
    { path: "/torten/:slug", element: <TortenSeite /> },
    { path: "/korb", element: <Korb /> },
    { path: "*", element: <NichtGefunden /> },
  ]},
]);

function Rahmen() {
  const { korb } = useKorb();
  const stueck = korb.reduce((summe, p) => summe + p.stueck, 0);
  return (
    <>
      <nav>
        <Link to="/torten">Torten</Link> <Link to="/korb">Warenkorb ({stueck})</Link>
      </nav>
      <main><Outlet /></main>
    </>
  );
}

// Der Filter steht in der Adresse. So kann man ihn verschicken.
function Uebersicht() {
  const [suche, setSuche] = useSearchParams();
  const nurVegan = suche.get("vegan") === "ja";
  return (
    <>
      <h1>Torten</h1>
      <label>
        <input type="checkbox" checked={nurVegan}
               onChange={() => setSuche(nurVegan ? {} : { vegan: "ja" })} /> nur vegan
      </label>
      <ul>
        {TORTEN.filter((t) => !nurVegan || t.vegan).map((t) => (
          <li key={t.id}><Link to={`/torten/${t.id}`}>{t.name}</Link></li>
        ))}
      </ul>
    </>
  );
}

function TortenSeite() {
  const { slug } = useParams();
  const { tun } = useKorb();
  const torte = TORTEN.find((t) => t.id === slug);
  if (!torte) return <NichtGefunden />;
  return (
    <>
      <h1>{torte.name}</h1>
      <button type="button" onClick={() => tun({ art: "dazu", id: torte.id })}>
        {torte.name} vorbestellen
      </button>
    </>
  );
}

function Korb() {
  const { korb, tun } = useKorb();
  if (korb.length === 0) return <h1>Ihr Warenkorb ist leer.</h1>;
  return (
    <>
      <h1>Warenkorb</h1>
      <ul>
        {korb.map((p) => (
          <li key={p.id}>
            {p.stueck} × {TORTEN.find((t) => t.id === p.id)?.name}{" "}
            <button type="button" onClick={() => tun({ art: "menge", id: p.id, stueck: 0 })}>
              entfernen
            </button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => tun({ art: "leeren" })}>Korb leeren</button>
    </>
  );
}

function NichtGefunden() {
  return <><h1>Diese Seite gibt es nicht.</h1><Link to="/torten">Zu den Torten</Link></>;
}

createRoot(document.querySelector("#app")!).render(
  <KorbProvider><RouterProvider router={router} /></KorbProvider>,
);
