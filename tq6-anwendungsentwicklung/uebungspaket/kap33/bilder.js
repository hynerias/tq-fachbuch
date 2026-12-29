// Kapitel 33: ein großes Testbild malen und in drei Formaten verkleinern
import { mkdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ordner = fileURLToPath(new URL("bild/", import.meta.url));
await mkdir(ordner, { recursive: true });

// Torte aus Kreisen, dazu Rauschen wie auf einem echten Foto
const kruemel = Array.from({ length: 900 }, (_, i) => {
  const w = i * 2.399963, r = 40 * Math.sqrt(i);
  return `<circle cx="${2000 + r * Math.cos(w)}" cy="${1500 + r * Math.sin(w)}" r="${14 + i % 23}"
    fill="hsl(${12 + i % 30} ${45 + i % 40}% ${25 + i % 55}%)"/>`;
}).join("");
const bild = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="3000">
  <defs><radialGradient id="g"><stop offset="0" stop-color="#fff8ee"/><stop offset="1" stop-color="#7a3e12"/>
  </radialGradient></defs><rect width="4000" height="3000" fill="url(#g)"/>${kruemel}</svg>`);
const rauschen = await sharp({
  create: { width: 4000, height: 3000, channels: 3, background: "#808080",
            noise: { type: "gaussian", mean: 128, sigma: 9 } },
}).png().toBuffer();

await sharp(bild).composite([{ input: rauschen, blend: "soft-light" }])
  .jpeg({ quality: 92 }).toFile(`${ordner}gross.jpg`);
const klein = () => sharp(`${ordner}gross.jpg`).resize(800, 600);
await klein().jpeg({ quality: 80 }).toFile(`${ordner}klein.jpg`);
await klein().webp({ quality: 78 }).toFile(`${ordner}klein.webp`);
await klein().avif({ quality: 55 }).toFile(`${ordner}klein.avif`);

for (const name of ["gross.jpg", "klein.jpg", "klein.webp", "klein.avif"]) {
  console.log(name.padEnd(12), Math.round((await stat(ordner + name)).size / 1024), "KB");
}
