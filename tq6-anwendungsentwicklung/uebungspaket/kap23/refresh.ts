import { createHash, randomBytes } from "node:crypto";

interface Eintrag { familie: string; person: string; benutzt: boolean }
const refresh = new Map<string, Eintrag>();
const abdruck = (token: string) => createHash("sha256").update(token).digest("hex");

export function ausgeben(person: string, familie = randomBytes(8).toString("hex")): string {
  const token = randomBytes(32).toString("base64url");
  refresh.set(abdruck(token), { familie, person, benutzt: false });
  return token;
}

export function erneuern(token: string): string | null {
  const e = refresh.get(abdruck(token));
  if (!e) return null;
  if (e.benutzt) {                       // schon einmal eingelöst: gestohlen?
    for (const [k, v] of refresh) if (v.familie === e.familie) refresh.delete(k);
    return null;
  }
  e.benutzt = true;
  return ausgeben(e.person, e.familie);
}
