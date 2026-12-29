// @vitest-environment jsdom
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, expect, test } from "vitest";
import { Suche } from "./Suche.tsx";

const server = setupServer(
  http.get("http://shop.test/v1/torten", () =>
    HttpResponse.json({ daten: [{ name: "Schwarzwälder Kirsch" }], naechste: null })));
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => { server.resetHandlers(); cleanup(); });
afterAll(() => server.close());

test("zeigt gefundene Torten", async () => {
  render(<Suche />);
  await userEvent.type(screen.getByLabelText("Torte suchen"), "kirsch");
  await userEvent.click(screen.getByRole("button", { name: "Suchen" }));
  expect(await screen.findByText("Schwarzwälder Kirsch")).toBeTruthy();
});

test("sagt freundlich Bescheid, wenn der Server klemmt", async () => {
  server.use(http.get("http://shop.test/v1/torten",
    () => new HttpResponse(null, { status: 503 })));
  render(<Suche />);
  await userEvent.click(screen.getByRole("button", { name: "Suchen" }));
  expect((await screen.findByRole("alert")).textContent).toContain("klemmt gerade");
});
