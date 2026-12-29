import { createHash, randomBytes } from "node:crypto";

// Im Betrieb liegt das in Redis oder in der Datenbank.
const sitzungen = new Map<string, { person: string; bis: number }>();
const abdruck = (token: string) => createHash("sha256").update(token).digest("hex");

export function anmelden(person: string): string {
  const token = randomBytes(32).toString("base64url");
  sitzungen.set(abdruck(token), { person, bis: Date.now() + 8 * 3_600_000 });
  return token;                       // nur dieses eine Mal
}

export function werIst(token: string): string | undefined {
  const s = sitzungen.get(abdruck(token));
  return s && s.bis > Date.now() ? s.person : undefined;
}

export const abmelden = (token: string) => sitzungen.delete(abdruck(token));
