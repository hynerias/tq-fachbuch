import { renderToString } from "react-dom/server";
import { TortenSeite, type Torte } from "./Seite";

const sicher = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function seite(torte: Torte): string {
  const daten = JSON.stringify(torte).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><title>${sicher(torte.name)}</title></head>
<body>
<div id="wurzel">${renderToString(<TortenSeite torte={torte} />)}</div>
<script type="application/json" id="daten">${daten}</script>
<script type="module" src="/client.js"></script>
</body></html>`;
}
