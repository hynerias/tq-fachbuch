import { expect, test } from "vitest";
import { seite } from "./src/server.tsx";

test("der Preis steht im fertigen HTML", () => {
  expect(seite({ slug: "k", name: "Käsesahne", cent: 2990, zutaten: ["Milch"] })).toContain("29,90");
});
test("ein böser Name wird nicht zum Skript", () => {
  const html = seite({ slug: "b", name: "</script><script>alert(1)</script>", cent: 1, zutaten: [] });
  expect(html).not.toContain("<script>alert");
});
