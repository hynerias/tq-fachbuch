import request from "supertest";
import { expect, test } from "vitest";
import { erstelleApp, istIntern, maskiere } from "./schutz.ts";

test("aus dem Angriff wird Text, O'Malley bleibt lesbar", async () => {
  expect(maskiere(`<img src=x onerror="alert(1)">`))
    .toBe("&#60;img src=x onerror=&#34;alert(1)&#34;&#62;");
  expect(maskiere("O'Malley")).toBe("O&#39;Malley");
  const { text } = await request(erstelleApp()).get("/").query({ name: "<img src=x>" });
  expect(text).not.toContain("<img");
});
test("CSP: jede Antwort hat eine neue Nonce", async () => {
  const a = erstelleApp();
  const kopf = async () => (await request(a).get("/")).headers["content-security-policy"]!;
  const eins = await kopf();
  expect(eins).toContain("default-src 'self'");
  expect(eins).toMatch(/script-src 'self' 'nonce-/);
  expect(await kopf()).not.toBe(eins);
});
test("CSRF: fremde Seiten dürfen nichts ändern", async () => {
  const schicke = (von: string) =>
    request(erstelleApp()).post("/eintrag").set("Sec-Fetch-Site", von);
  expect((await schicke("cross-site")).status).toBe(403);
  expect((await schicke("same-origin")).status).toBe(204);
});
test("SSRF: das eigene Netz ist tabu", () => {
  expect(istIntern("169.254.169.254")).toBe(true);
  expect(istIntern("192.168.1.1")).toBe(true);
  expect(istIntern("203.0.113.7")).toBe(false);
});
