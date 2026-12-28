"""Gemeinsame Testdaten."""
from datetime import date

import pytest

from nachtlauf.modelle import Frist

KOPF = "frist_id;mandant_id;mandant;bezeichnung;faellig;kuerzel\n"


@pytest.fixture
def montag():
    """Der Montag mit dem leeren Blatt."""
    return date(2028, 6, 12)


@pytest.fixture
def fristen():
    """Drei Fristen, absichtlich unsortiert."""
    return [
        Frist(311, "Buchhandlung Quast", "Fristverlängerung", date(2028, 7, 3), "ALB"),
        Frist(304, "Hansa Druck GmbH", "Einspruch", date(2028, 6, 16), "ALB"),
        Frist(312, "Elektro Sander", "Stellungnahme", date(2028, 6, 9), "BEH"),
    ]


@pytest.fixture
def csv_datei(tmp_path):
    """Baut eine CSV-Datei aus Zeilen."""
    def bauen(*zeilen):
        pfad = tmp_path / "fristen.csv"
        pfad.write_text(KOPF + "".join(z + "\n" for z in zeilen), encoding="utf-8")
        return pfad
    return bauen
