import { describe, expect, test } from "vitest";
import { fruehesteAbholung } from "./abholung.ts";

describe("früheste Abholung", () => {
  test.each([
    ["Dienstag, vor 16 Uhr",             "2030-12-10T15:59", "2030-12-11"],
    ["Dienstag, ab 16 Uhr",              "2030-12-10T16:00", "2030-12-12"],
    ["Samstag springt über den Sonntag", "2030-12-14T10:00", "2030-12-16"],
  ])("%s", (_name, jetzt, erwartet) => {
    expect(fruehesteAbholung(new Date(jetzt))).toBe(erwartet);
  });

  test("Feiertage zählen nicht", () => {
    const zu = new Set(["2030-12-25", "2030-12-26"]);
    expect(fruehesteAbholung(new Date("2030-12-24T09:00"), zu)).toBe("2030-12-27");
  });
});
