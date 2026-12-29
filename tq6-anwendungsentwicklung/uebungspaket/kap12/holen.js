export class NetzFehler extends Error {
  constructor(status, text) {
    super(`HTTP ${status}: ${text}`);
    this.status = status;
  }
}

export async function holen(adresse, { warten = 3000, ...rest } = {}) {
  const signal = AbortSignal.timeout(warten);
  const antwort = await fetch(adresse, { ...rest, signal });
  if (!antwort.ok) throw new NetzFehler(antwort.status, antwort.statusText);
  return antwort.json();
}

const pause = (ms) => new Promise((fertig) => setTimeout(fertig, ms));

export async function mitWiederholung(aufgabe, versuche = 4, basis = 500) {
  for (let n = 1; ; n++) {
    try {
      return await aufgabe();
    } catch (fehler) {
      const endgueltig = fehler.status >= 400 && fehler.status < 500;
      if (endgueltig || n === versuche) throw fehler;
      const hoechstens = basis * 2 ** (n - 1);   // 500, 1000, 2000 ms
      await pause(Math.random() * hoechstens);
    }
  }
}
