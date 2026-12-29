import { useEffect, useState } from "react";
import type { Torte } from "./typen.ts";

export function useTorten(filiale: string) {
  const [torten, setTorten] = useState<Torte[] | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  useEffect(() => {
    const abbruch = new AbortController();
    setTorten(null);
    setFehler(null);
    fetch(`/api/torten?filiale=${filiale}`, { signal: abbruch.signal })
      .then((a) => (a.ok ? a.json() : Promise.reject(new Error(`HTTP ${a.status}`))))
      .then(setTorten)
      .catch((e) => { if (!abbruch.signal.aborted) setFehler(e.message); });
    return () => abbruch.abort();          // aufräumen
  }, [filiale]);                           // nur, wenn sich die Filiale ändert

  return { torten, fehler };
}
