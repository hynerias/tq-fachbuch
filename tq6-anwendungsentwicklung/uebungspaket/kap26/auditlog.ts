import { createHash } from "node:crypto";

export interface Eintrag { zeit: string; wer: string; was: string; vorher: string; hash: string }
export const log: Eintrag[] = [];
const abdruck = (e: Omit<Eintrag, "hash">) =>
  createHash("sha256").update(JSON.stringify([e.zeit, e.wer, e.was, e.vorher])).digest("hex");

export function notiere(wer: string, was: string) {
  const e = { zeit: new Date().toISOString(), wer, was,
              vorher: log.at(-1)?.hash ?? "Anfang" };
  log.push({ ...e, hash: abdruck(e) });
}

export const ersterFehler = () => log.findIndex((e, i) =>
  e.vorher !== (log[i - 1]?.hash ?? "Anfang") || e.hash !== abdruck(e));
