import { mkdir, writeFile, readFile } from "node:fs/promises";
import { seite } from "./dist-ssr/server.js";

const torten = JSON.parse(await readFile("torten.json", "utf8"));
for (const torte of torten) {
  const ordner = `dist/torten/${torte.slug}`;
  await mkdir(ordner, { recursive: true });
  await writeFile(`${ordner}/index.html`, seite(torte));
}
console.log(`${torten.length} Seiten erzeugt`);
