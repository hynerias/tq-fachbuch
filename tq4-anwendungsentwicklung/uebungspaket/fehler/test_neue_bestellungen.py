"""Regressionstest zu Fehler 47. Legt seine Daten selbst an und nimmt alles zurück."""
import os
from datetime import date

import psycopg
import pytest

from neue_bestellungen import neue_bestellungen


@pytest.fixture
def db():
    with psycopg.connect(os.environ["BACKBUCH_DSN"]) as verbindung:
        verbindung.execute("DELETE FROM bestellung")
        yield verbindung
        verbindung.rollback()


@pytest.mark.parametrize("zone", ["UTC", "Europe/Berlin", "America/New_York"])
@pytest.mark.parametrize("zeitpunkt, tag", [
    ("2028-12-23 00:20+01", date(2028, 12, 23)),    # der gemeldete Fall
    ("2028-12-22 23:59+01", date(2028, 12, 22)),    # kurz davor
    ("2028-07-01 01:30+02", date(2028, 7, 1)),      # Sommerzeit
])
def test_bestellung_zaehlt_am_ortstag(db, zone, zeitpunkt, tag):
    db.execute("SELECT set_config('TimeZone', %s, true)", (zone,))
    (nr,) = db.execute("""INSERT INTO bestellung (kunde_id, filiale_id, bestellt_am, abholung)
                          VALUES (1001, 1, %s, %s) RETURNING bestellung_id""",
                       (zeitpunkt, tag)).fetchone()
    assert neue_bestellungen(db, tag) == [nr]
