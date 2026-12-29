// Kapitel 30: 15 Sekunden lang bestellen und zählen, wer antwortet.
// Schalten Sie währenddessen in einem zweiten Fenster um.
import https from "node:https";

const DAUER = 15_000;
// Das Übungszertifikat ist selbst unterschrieben. Nur deshalb ist die Prüfung hier aus.
// Jede Bestellung nimmt eine neue Verbindung. Beim Umschalten schließt NGINX die ruhenden
// Verbindungen. Wer mit keepAlive genau in diesem Moment sendet, müsste es noch einmal versuchen.
const agent = new https.Agent({ rejectUnauthorized: false, keepAlive: false });
const zaehler = {};
const zaehle = (was) => { zaehler[was] = (zaehler[was] ?? 0) + 1; };

function bestelle() {
  return new Promise((fertig) => {
    const anfrage = https.request({
      agent, host: "127.0.0.1", port: 8443, path: "/api/bestellungen", method: "POST",
      servername: "shop.test", headers: { Host: "shop.test" },
    }, (antwort) => {
      let text = "";
      antwort.on("data", (teil) => { text += teil; });
      antwort.on("end", () => {
        zaehle(antwort.statusCode === 201 ? `201 ${JSON.parse(text).version}` : antwort.statusCode);
        fertig();
      });
    });
    anfrage.on("error", (fehler) => { zaehle(fehler.code); fertig(); });
    anfrage.end();
  });
}

const start = Date.now();
const offen = [];
while (Date.now() - start < DAUER) {
  offen.push(bestelle());
  await new Promise((r) => setTimeout(r, 25));
}
await Promise.all(offen);
console.log(zaehler);
agent.destroy();
