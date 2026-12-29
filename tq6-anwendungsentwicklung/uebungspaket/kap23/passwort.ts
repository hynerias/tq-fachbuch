import { hash, verify } from "@node-rs/argon2";

const einstellung = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const speichern = (passwort: string) => hash(passwort, einstellung);
export const stimmt = (gespeichert: string, eingabe: string) => verify(gespeichert, eingabe);
