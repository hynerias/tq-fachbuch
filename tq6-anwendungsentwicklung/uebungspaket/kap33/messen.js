// Kapitel 33: LCP und CLS bei schwachem Empfang (1,6 Mbit/s) messen, dazu INP.
// Vorher: npm run kap33:bilder, und in einem zweiten Fenster: npm run shop
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
for (const pfad of ["/langsam", "/schnell"]) {
  const page = await browser.newPage({ viewport: { width: 412, height: 800 } });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions",
    { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await page.addInitScript(() => {
    window.werte = { lcp: 0, cls: 0 };
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { werte.lcp = e.startTime; }))
      .observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => { werte.cls += e.value; }))
      .observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(`http://localhost:4173${pfad}`, { timeout: 90_000 });
  await page.waitForTimeout(500);
  const { lcp, cls } = await page.evaluate(() => werte);
  console.log(`${pfad}: LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(3)}`);
  await page.close();
}

const page = await browser.newPage();
await page.setContent(`<button id="stur">stur</button><button id="hoeflich">höflich</button>`);
await page.evaluate(() => {
  window.dauer = {};
  new PerformanceObserver((l) => l.getEntries().forEach((e) => {
    if (e.interactionId) dauer[e.target.id] = Math.max(dauer[e.target.id] ?? 0, e.duration);
  })).observe({ type: "event", durationThreshold: 16 });

  const posten = Array.from({ length: 40 });
  const rechne = () => { const t = performance.now(); while (performance.now() - t < 10); };
  async function alleRechnen(posten) {
    for (const p of posten) {
      await scheduler.yield();      // lässt Eingaben und Anzeige vor
      rechne(p);
    }
  }
  document.querySelector("#stur").onclick = () => posten.forEach(rechne);
  document.querySelector("#hoeflich").onclick = () => alleRechnen(posten);
});
for (const id of ["stur", "hoeflich"]) {
  await page.click(`#${id}`);
  await page.waitForTimeout(800);
  console.log(`${id}: Antwort nach ${await page.evaluate((i) => dauer[i] ?? "unter 16", id)} ms`);
}
await browser.close();
