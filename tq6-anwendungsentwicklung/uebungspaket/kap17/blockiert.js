// Rechenbeispiel aus Kapitel 17: Hundert warten schneller als einer rechnet
import http from "node:http";
import { pbkdf2, pbkdf2Sync } from "node:crypto";
import { isMainThread, parentPort, Worker } from "node:worker_threads";

if (isMainThread) await messen();
else bedienen();

// Der Server läuft in einem eigenen Faden, damit er nur sich selbst aufhält.
function bedienen() {
  const RUNDEN = 2_000_000;
  const server = http.createServer((req, res) => {
    if (req.url === "/rechnen") {
      pbkdf2Sync("a", "b", RUNDEN, 64, "sha512");                // hält alle auf
      res.end();
    } else if (req.url === "/hilfsfaden") {
      pbkdf2("a", "b", RUNDEN, 64, "sha512", () => res.end());   // rechnet nebenan
    } else if (req.url === "/warten") {
      setTimeout(() => res.end(), 1000);
    } else {
      res.end("ok");
    }
  });
  server.listen(0, () => parentPort.postMessage(server.address().port));
}

async function messen() {
  const kellner = new Worker(new URL(import.meta.url));
  const port = await new Promise((bereit) => kellner.once("message", bereit));
  async function dauer(pfad) {
    const start = performance.now();
    await (await fetch(`http://localhost:${port}${pfad}`)).text();
    return Math.round(performance.now() - start);
  }

  await dauer("/");
  for (const pfad of ["/rechnen", "/hilfsfaden"]) {
    const lang = dauer(pfad);
    await new Promise((r) => setTimeout(r, 30));
    const kurz = await dauer("/");
    console.log(`${pfad}: lange Anfrage ${await lang} ms, kurze daneben ${kurz} ms`);
  }
  const start = performance.now();
  await Promise.all(Array.from({ length: 100 }, () => dauer("/warten")));
  console.log(`100 wartende Anfragen zusammen: ${Math.round(performance.now() - start)} ms`);
  await kellner.terminate();
}
