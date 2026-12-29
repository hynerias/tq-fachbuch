import { expect, test } from "vitest";
import { ausstellen, pruefen } from "./jwt.ts";
import { speichern, stimmt } from "./passwort.ts";
import { ausgeben, erneuern } from "./refresh.ts";
import { abmelden, anmelden, werIst } from "./sitzung.ts";
import { totp } from "./totp.ts";

test("Passwort: gespeichert wird nur der Abdruck", async () => {
  const gespeichert = await speichern("Zimt nicht sparen!");
  expect(gespeichert).toMatch(/^\$argon2id\$/);
  expect(await stimmt(gespeichert, "Zimt nicht sparen!")).toBe(true);
  expect(await stimmt(gespeichert, "zimt nicht sparen!")).toBe(false);
});
test("Sitzung: nach dem Abmelden kennt uns niemand mehr", () => {
  const token = anmelden("swantje");
  expect(werIst(token)).toBe("swantje");
  abmelden(token);
  expect(werIst(token)).toBeUndefined();
});
test("JWT: eine geänderte Rolle fällt auf", async () => {
  const jwt = await ausstellen();
  expect((await pruefen(jwt)).sub).toBe("swantje");
  const [kopf, inhalt, unterschrift] = jwt.split(".") as [string, string, string];
  const daten = JSON.parse(Buffer.from(inhalt, "base64url").toString());
  const falsch = Buffer.from(JSON.stringify({ ...daten, rolle: "inhaber" })).toString("base64url");
  await expect(pruefen([kopf, falsch, unterschrift].join("."))).rejects.toThrow();
  const ohne = Buffer.from('{"alg":"none"}').toString("base64url");
  await expect(pruefen(`${ohne}.${inhalt}.`)).rejects.toThrow();
});
test("Refresh-Token: zweimal eingelöst sperrt die ganze Familie", () => {
  const erstes = ausgeben("swantje");
  const zweites = erneuern(erstes)!;
  expect(zweites).toBeTruthy();
  expect(erneuern(erstes)).toBeNull();
  expect(erneuern(zweites)).toBeNull();
});
test("TOTP: die Prüfwerte aus RFC 6238", () => {
  const geheimnis = Buffer.from("12345678901234567890");
  expect(totp(geheimnis, 59_000, 8)).toBe("94287082");
  expect(totp(geheimnis, 1_111_111_109_000, 8)).toBe("07081804");
});
