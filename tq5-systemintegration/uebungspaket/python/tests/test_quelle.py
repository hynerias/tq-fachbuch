"""Tests für die CSV-Quelle."""
from datetime import date

import pytest

from nachtlauf.fehler import QuelleFehler
from nachtlauf.quelle import CsvQuelle


def test_liest_umlaute_und_leerzeichen(csv_datei):
    pfad = csv_datei("302;10417;Bäckerei Hansen;Umsatzsteuer;2028-06-12;LOR")
    frist = CsvQuelle(pfad).lade()[0]
    assert frist.mandant == "Bäckerei Hansen"
    assert frist.faellig == date(2028, 6, 12)


def test_kaputtes_datum_nennt_die_zeile(csv_datei):
    pfad = csv_datei(
        "302;10417;Bäckerei Hansen;Umsatzsteuer;2028-06-12;LOR",
        "303;10424;Fahrrad Paulsen;Unterlagen;31.06.2028;DEM",
    )
    with pytest.raises(QuelleFehler, match="Zeile 3"):
        CsvQuelle(pfad).lade()


def test_fehlende_datei(tmp_path):
    with pytest.raises(QuelleFehler, match="nicht lesbar"):
        CsvQuelle(tmp_path / "gibtsnicht.csv").lade()
