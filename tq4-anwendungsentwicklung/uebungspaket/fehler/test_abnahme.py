"""Automatische Prüfungen zur Abnahme. Nur gegen eine Testdatenbank ausführen."""
import os
import threading
import time

import psycopg
import pytest

DSN = os.environ["BACKBUCH_DSN"]
NEU = "INSERT INTO bestellung (kunde_id, filiale_id, abholung) VALUES (1001, %s, %s)"


@pytest.fixture
def db():
    with psycopg.connect(DSN) as verbindung:
        yield verbindung
        verbindung.rollback()


def test_a1_ohne_abholdatum_keine_bestellung(db):
    with pytest.raises(psycopg.errors.NotNullViolation):
        db.execute(NEU, (1, None))


def test_a2_backliste_buxtehude(db):
    zeilen = db.execute("""
        SELECT p.name, sum(bp.menge) FROM bestellung b
        JOIN bestellposition bp USING (bestellung_id) JOIN produkt p USING (produkt_id)
        WHERE b.abholung = '2028-11-28' AND b.filiale_id = 1 AND b.status <> 'storniert'
        GROUP BY p.name ORDER BY p.name""").fetchall()
    assert zeilen == [("Christstollen", 2), ("Roggenbrot", 1)]


def test_a3_drei_filialen_gleichzeitig():
    start, fertig = threading.Barrier(3), []

    def bestelle(filiale):
        with psycopg.connect(DSN) as eigene:
            eigene.execute(NEU, (filiale, "2029-02-10"))
            start.wait(timeout=5)          # alle drei Transaktionen sind jetzt offen
            eigene.rollback()
            fertig.append(filiale)

    faeden = [threading.Thread(target=bestelle, args=(f,)) for f in (1, 2, 3)]
    [f.start() for f in faeden]; [f.join() for f in faeden]
    assert sorted(fertig) == [1, 2, 3]


def test_a5_unter_einer_sekunde(db):
    beginn = time.perf_counter()
    db.execute(NEU, (1, "2029-02-10"))
    assert time.perf_counter() - beginn < 1
