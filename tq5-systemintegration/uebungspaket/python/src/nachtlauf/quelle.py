"""Woher die Fristen kommen: Datei oder Datenbank."""
import csv
from abc import ABC, abstractmethod
from datetime import date

from .fehler import QuelleFehler
from .modelle import Frist


class Fristenquelle(ABC):
    """Bauplan: Jede Quelle kann offene Fristen liefern."""

    @abstractmethod
    def lade(self) -> list[Frist]:
        """Liefert alle offenen Fristen."""


class CsvQuelle(Fristenquelle):
    """Liest den Export fristen.csv."""

    def __init__(self, pfad):
        self.pfad = pfad

    def lade(self) -> list[Frist]:
        try:
            with open(self.pfad, encoding="utf-8", newline="") as datei:
                zeilen = list(csv.DictReader(datei, delimiter=";"))
        except OSError as fehler:
            raise QuelleFehler(f"Export nicht lesbar: {fehler}") from fehler
        return [self._aus_zeile(nr, z) for nr, z in enumerate(zeilen, start=2)]

    @staticmethod
    def _aus_zeile(nummer, zeile) -> Frist:
        try:
            return Frist(
                frist_id=int(zeile["frist_id"]),
                mandant=zeile["mandant"],
                bezeichnung=zeile["bezeichnung"],
                faellig=date.fromisoformat(zeile["faellig"]),
                kuerzel=zeile["kuerzel"],
            )
        except (KeyError, TypeError, ValueError) as fehler:
            raise QuelleFehler(f"Zeile {nummer}: {fehler}") from fehler


class DbQuelle(Fristenquelle):
    """Liest direkt aus der Datenbank kanzlei."""

    ABFRAGE = """
        SELECT f.frist_id, m.name, f.bezeichnung, f.faellig, p.kuerzel
        FROM frist f
        JOIN mandant m USING (mandant_id)
        JOIN mitarbeiter p USING (mitarbeiter_id)
        WHERE f.erledigt_am IS NULL AND f.faellig <= %s
        ORDER BY f.faellig, m.name
    """

    def __init__(self, verbindung, bis: date):
        self.verbindung = verbindung
        self.bis = bis

    def lade(self) -> list[Frist]:
        with self.verbindung.cursor() as cursor:
            cursor.execute(self.ABFRAGE, (self.bis,))
            return [Frist(*zeile) for zeile in cursor]
