"""Holt offene Fristen aus dem Portal, mit Seiten, Zeitgrenze und Wiederholung."""
import os
import time

import requests

WIEDERHOLBAR = {429, 502, 503, 504}


class Portal:
    """Zugriff auf die Fristen im Mandantenportal."""

    def __init__(self, basis, token, versuche=4):
        self.basis = basis.rstrip("/")
        self.versuche = versuche
        self.sitzung = requests.Session()
        self.sitzung.headers["Authorization"] = f"Bearer {token}"

    def _hole(self, pfad, **frage):
        for versuch in range(1, self.versuche + 1):
            antwort = self.sitzung.get(f"{self.basis}{pfad}", params=frage, timeout=(3, 10))
            if antwort.status_code not in WIEDERHOLBAR or versuch == self.versuche:
                antwort.raise_for_status()
                return antwort.json()
            pause = int(antwort.headers.get("Retry-After", 2 ** versuch))
            print(f"Status {antwort.status_code}, warte {pause} s")
            time.sleep(pause)
        return None

    def offene_fristen(self):
        """Liefert alle offenen Fristen, Seite für Seite."""
        seite = 1
        while seite:
            ergebnis = self._hole("/fristen", erledigt="false", seite=seite)
            yield from ergebnis["daten"]
            seite = ergebnis["naechste_seite"]


if __name__ == "__main__":
    portal = Portal("http://localhost:8080/api/v1", os.environ["PORTAL_TOKEN"])
    for frist in portal.offene_fristen():
        print(frist["id"], frist["faellig"], frist["mandant"])
