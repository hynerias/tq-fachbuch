import { createHmac } from "node:crypto";

export function totp(geheimnis: Buffer, zeitMs: number, stellen = 6): string {
  const schritt = Buffer.alloc(8);
  schritt.writeBigUInt64BE(BigInt(Math.floor(zeitMs / 30_000)));
  const h = createHmac("sha1", geheimnis).update(schritt).digest();
  const ab = h[h.length - 1]! & 15;
  const zahl = (h.readUInt32BE(ab) & 0x7fffffff) % 10 ** stellen;
  return String(zahl).padStart(stellen, "0");
}
