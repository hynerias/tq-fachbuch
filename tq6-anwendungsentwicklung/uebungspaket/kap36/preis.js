// So stand es in rechnen.php, Zeile für Zeile übertragen.
export function alt(art, m, s, t) {
  let p = 0;
  if (art == 1) { p = m * 34.9; if (m > 2) { p = p * 0.95; } }
  else { if (art == 2) { p = m * 21; if (m > 2) { p = p * 0.95; } } }
  if (s == 1) { p = p + 2.5; }
  if (t == 4) { p = p - 1; }
  return Math.round(p * 100) / 100;
}

// Dieselbe Regel, lesbar.
const PREIS_CENT = { 1: 3490, 2: 2100 };
const BESCHRIFTUNG_CENT = 250;
const DONNERSTAG = 4;

export function neu(art, menge, beschriftet, wochentag) {
  let cent = (PREIS_CENT[art] ?? 0) * menge;
  if (menge > 2) cent = Math.round(cent * 0.95);
  if (beschriftet) cent += BESCHRIFTUNG_CENT;
  if (wochentag === DONNERSTAG) cent -= 100;      // Absicht, siehe ADR 0019
  return cent / 100;
}
