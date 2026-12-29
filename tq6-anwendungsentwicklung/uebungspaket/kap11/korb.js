const korb = [
  { name: "Franzbrötchen", stueck: 6, cent: 180 },
  { name: "Schwarzwälder", stueck: 1, cent: 3490 },
  { name: "Mehrkornbrot", stueck: 0, cent: 420 },
];

export function summe(positionen) {
  return positionen
    .filter(({ stueck }) => stueck > 0)
    .reduce((bisher, { stueck, cent }) => bisher + stueck * cent, 0);
}

const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
console.log(euro.format(summe(korb) / 100));   // 45,70 €
