// Kleiner Shop für die Kapitel 32 bis 34. Start: npm run shop
import { fileURLToPath } from "node:url";
import express from "express";

const pfad = (relativ) => fileURLToPath(new URL(relativ, import.meta.url));
const a = express();
a.use(express.urlencoded({ extended: false }));
a.use("/bild", express.static(pfad("../kap33/bild")));
a.get("/sw.js", (_req, res) => res.sendFile(pfad("../kap34/sw.js")));

const seite = (titel, inhalt) => `<!doctype html>
<html lang="de">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${titel}</title></head>
<body><main><h1>${titel}</h1>${inhalt}</main></body>
</html>`;
let nr = 1000;

a.get("/torten/schwarzwaelder-kirsch", (_req, res) => res.send(seite("Schwarzwälder Kirsch", `
  <p>34,90 €</p>
  <form method="post" action="/bestellen">
    <label>Stückzahl <input name="stueck" type="number" value="1" min="1" max="20"></label>
    <label>Name <input name="name" required></label>
    <button>Bestellen</button>
  </form>`)));
a.post("/bestellen", (_req, res) => res.redirect(303, `/danke?nr=${++nr}`));
a.get("/danke", (req, res) => res.send(seite("Vielen Dank!",
  `<p role="status">Ihre Bestellung ${Number(req.query.nr)} ist in der Backstube.</p>`)));

// Kapitel 33: dieselbe Seite, einmal mit dem großen und einmal mit dem passenden Bild
a.get("/langsam", (_req, res) => res.send(seite("Torten",
  `<img src="/bild/gross.jpg" style="width:100%" alt="Torte"><p>Text darunter</p>`)));
a.get("/schnell", (_req, res) => res.send(seite("Torten",
  `<img src="/bild/klein.avif" width="800" height="600" style="width:100%;height:auto"
        alt="Torte" fetchpriority="high"><p>Text darunter</p>`)));

// Kapitel 34: Service Worker
a.get("/offline-shop", (_req, res) => res.send(seite("Shop",
  `<script>navigator.serviceWorker.register("/sw.js")</script>`)));
a.get("/offline.html", (_req, res) => res.send(seite("Gerade kein Netz", "<p>Ihr Korb ist noch da.</p>")));

a.listen(4173, () => console.log("http://localhost:4173/torten/schwarzwaelder-kirsch"));
