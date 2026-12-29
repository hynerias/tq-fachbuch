import { expect, test } from "vitest";
import { alt, neu } from "./preis.js";

test("drei Torten: alt und neu unterscheiden sich um einen Cent", () => {
  expect(alt(1, 3, 0, 0)).toBe(99.46);
  expect(neu(1, 3, false, 0)).toBe(99.47);
});
test("donnerstags einen Euro weniger, das ist Absicht", () => {
  expect(neu(2, 1, false, 4)).toBe(20);
  expect(neu(2, 1, false, 5)).toBe(21);
});
