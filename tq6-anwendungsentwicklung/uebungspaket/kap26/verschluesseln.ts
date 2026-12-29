import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Nur zum Üben. Im Betrieb kommt der Schlüssel aus dem Tresor.
const schluessel = randomBytes(32);

export function verschluesseln(klartext: string): Buffer {
  const iv = randomBytes(12);                          // jedes Mal neu
  const c = createCipheriv("aes-256-gcm", schluessel, iv);
  const inhalt = Buffer.concat([c.update(klartext, "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), inhalt]);
}

export function entschluesseln(paket: Buffer): string {
  const d = createDecipheriv("aes-256-gcm", schluessel, paket.subarray(0, 12));
  d.setAuthTag(paket.subarray(12, 28));
  return Buffer.concat([d.update(paket.subarray(28)), d.final()]).toString("utf8");
}
