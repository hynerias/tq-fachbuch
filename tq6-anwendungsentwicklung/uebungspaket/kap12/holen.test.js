import http from "node:http";
import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { holen, mitWiederholung } from "./holen.js";

let anrufe = 0;
let basis;
const server = http.createServer((req, res) => {
  anrufe++;
  if (req.url === "/lahm") return setTimeout(() => res.end("{}"), 1000);
  if (req.url === "/weg") { res.statusCode = 404; return res.end(); }
  if (req.url === "/wackelt" && anrufe < 3) { res.statusCode = 503; return res.end(); }
  res.end(JSON.stringify({ anrufe }));
});
beforeAll(async () => {
  await new Promise((bereit) => server.listen(0, bereit));
  basis = `http://localhost:${server.address().port}`;
});
afterAll(() => { server.closeAllConnections(); server.close(); });
beforeEach(() => { anrufe = 0; });

test("wer zu lange braucht, wird nicht abgewartet", async () => {
  await expect(holen(`${basis}/lahm`, { warten: 100 })).rejects.toThrow(/timeout/i);
});
test("beim dritten Mal klappt es", async () => {
  expect(await mitWiederholung(() => holen(`${basis}/wackelt`), 4, 10)).toEqual({ anrufe: 3 });
});
test("ein 404 wird nicht wiederholt", async () => {
  await expect(mitWiederholung(() => holen(`${basis}/weg`), 4, 10)).rejects.toThrow("HTTP 404");
  expect(anrufe).toBe(1);
});
