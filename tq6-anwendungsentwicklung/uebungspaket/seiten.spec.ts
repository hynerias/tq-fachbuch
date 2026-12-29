// Prüft die Seiten der Kapitel 6 bis 15 und 33 im Browser. Start: npm run test:browser
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SEITEN = "http://localhost:5173";

test("Kapitel 8: Dialog öffnet und schließt", async ({ page }) => {
  await page.goto(`${SEITEN}/kap08/karte.html`);
  const knopf = page.getByRole("button", { name: "Allergene ansehen" });
  await knopf.click();
  await expect(page.getByRole("dialog", { name: "Schwarzwälder Kirschtorte" })).toBeVisible();
  await page.getByRole("button", { name: "Schließen" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(knopf).toBeFocused();
});

test("Kapitel 9: Spalten nach Platz", async ({ page }) => {
  const spalten = () => page.locator(".torten").evaluate((e) =>
    getComputedStyle(e).gridTemplateColumns.split(" ").length);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(`${SEITEN}/kap09/uebersicht.html`);
  expect(await spalten()).toBe(1);
  await page.setViewportSize({ width: 800, height: 800 });
  expect(await spalten()).toBe(3);
  await expect(page.locator("filial-status")).toHaveText(/^Stade: (geöffnet|geschlossen)$/);
});

test("Kapitel 10: die Ebene entscheidet, nicht die Spezifität", async ({ page }) => {
  await page.goto(`${SEITEN}/kap10/ebenen.html`);
  await expect(page.locator(".rot")).toHaveCSS("color", "rgb(255, 0, 0)");
});

test("Kapitel 11: verschieben ohne Maus", async ({ page }) => {
  await page.goto(`${SEITEN}/kap11/backtag.html`);
  await page.getByRole("button", { name: "Schwarzwälder Kirsch nach oben" }).press("Enter");
  await expect(page.getByRole("status")).toHaveText("Jetzt an Platz 2 von 4.");
  await expect(page.getByRole("listitem").nth(1)).toContainText("Schwarzwälder Kirsch");
});

test("Kapitel 11: nach dem Abmelden ist Ruhe", async ({ page }) => {
  await page.goto(`${SEITEN}/kap11/abmelden.html`);
  await page.setViewportSize({ width: 500, height: 700 });
  await expect(page.locator("#zahl")).not.toHaveText("0");
  await page.getByRole("button", { name: "Ansicht verlassen" }).click();
  const vorher = await page.locator("#zahl").textContent();
  await page.setViewportSize({ width: 400, height: 700 });
  await page.waitForTimeout(200);
  await expect(page.locator("#zahl")).toHaveText(vorher!);
});

test("Kapitel 14: laden, Fehler zeigen, richtig zählen", async ({ page }) => {
  await page.goto(`${SEITEN}/kap14/index.html`);
  await page.getByRole("button", { name: "Schwarzwälder Kirsch vorbestellen" }).click();
  await expect(page.getByRole("status").first()).toHaveText("Vorgemerkt: 1");
  await page.getByRole("button", { name: "Fassung A" }).click();
  await expect(page.locator("output")).toHaveText("1");
  await page.getByRole("button", { name: "Fassung B" }).click();
  await expect(page.locator("output")).toHaveText("4");
  await page.getByLabel("Filiale").selectOption("buxtehude");
  await expect(page.getByRole("alert")).toContainText("HTTP 503");
});

test("Kapitel 15: Korb und Adresse", async ({ page }) => {
  await page.goto("http://localhost:5174/torten");
  await page.getByLabel("nur vegan").check();
  await expect(page).toHaveURL(/vegan=ja/);
  await page.getByRole("link", { name: "Apfel-Streusel" }).click();
  const knopf = page.getByRole("button", { name: "Apfel-Streusel vorbestellen" });
  await knopf.click();
  await knopf.click();
  await page.getByRole("link", { name: "Warenkorb (2)" }).click();
  await expect(page.getByRole("listitem")).toContainText("2 × Apfel-Streusel");
});

test("Kapitel 33: das Diagramm kommt erst auf Wunsch", async ({ page }) => {
  await page.goto(`${SEITEN}/kap33/umsatz.html`);
  await page.getByRole("button", { name: "Diagramm zeigen" }).click();
  await expect(page.getByRole("button", { name: "Diagramm zeigen" })).toBeDisabled();
});

for (const pfad of ["kap08/karte.html", "kap09/uebersicht.html", "kap11/backtag.html"]) {
  test(`${pfad}: keine groben Barrieren`, async ({ page }) => {
    await page.goto(`${SEITEN}/${pfad}`);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
  });
}
