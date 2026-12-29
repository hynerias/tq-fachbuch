import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

class Tortenseite {
  constructor(private page: Page) {}
  async oeffnen(slug: string) { await this.page.goto(`/torten/${slug}`); }
  async bestelle(stueck: number, name: string) {
    await this.page.getByLabel("Stückzahl").fill(String(stueck));
    await this.page.getByLabel("Name").fill(name);
    await this.page.getByRole("button", { name: "Bestellen" }).click();
  }
}

test("eine Torte bestellen", async ({ page }) => {
  const torte = new Tortenseite(page);
  await torte.oeffnen("schwarzwaelder-kirsch");
  await torte.bestelle(2, "TEST Roboter");
  await expect(page.getByRole("heading", { name: "Vielen Dank!" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("in der Backstube");
});

test("Tortenseite hat keine groben Barrieren", async ({ page }) => {
  await page.goto("/torten/schwarzwaelder-kirsch");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

test("ohne Netz kommt eine freundliche Seite", async ({ page, context }) => {
  await page.goto("/offline-shop");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.goto("/torten/butterkuchen");
  await expect(page.getByRole("heading")).toHaveText("Gerade kein Netz");
});
