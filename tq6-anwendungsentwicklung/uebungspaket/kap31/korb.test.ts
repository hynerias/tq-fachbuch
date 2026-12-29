import { expect, test } from "vitest";
import { korbReducer } from "../kap15/korb.tsx";

test("zweimal dieselbe Torte ergibt eine Zeile mit zwei Stück", () => {
  const einmal = korbReducer([], { art: "dazu", id: "kirsch" });
  const zweimal = korbReducer(einmal, { art: "dazu", id: "kirsch" });
  expect(zweimal).toEqual([{ id: "kirsch", stueck: 2 }]);
  expect(einmal).toEqual([{ id: "kirsch", stueck: 1 }]);   // Original unverändert
});

test("Menge null entfernt die Zeile", () => {
  const korb = [{ id: "kirsch", stueck: 2 }, { id: "butter", stueck: 1 }];
  expect(korbReducer(korb, { art: "menge", id: "kirsch", stueck: 0 }))
    .toEqual([{ id: "butter", stueck: 1 }]);
});
