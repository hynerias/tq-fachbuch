// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import mermaid from "mermaid";
import { expect, test } from "vitest";

test("das Diagramm in container.md ist gültig", async () => {
  const text = readFileSync("kap37/container.md", "utf8");
  const diagramm = text.match(/```mermaid\n([^]*?)```/)![1]!;
  expect(await mermaid.parse(diagramm)).toBeTruthy();
});
