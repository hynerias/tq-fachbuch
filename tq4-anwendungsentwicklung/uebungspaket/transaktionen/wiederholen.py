"""Transaktion ausführen und bei Konflikten wiederholen. Benutzt in Kapitel 28."""
import random
import time

import psycopg

KONFLIKT = {"40001", "40P01"}   # Serialisierungsfehler, Deadlock


def in_transaktion(db, arbeit, versuche=4):
    """Ruft arbeit(db) in einer Transaktion auf und wiederholt sie als Ganzes."""
    for nr in range(1, versuche + 1):
        try:
            with db.transaction():
                return arbeit(db)
        except psycopg.OperationalError as fehler:
            if fehler.sqlstate not in KONFLIKT or nr == versuche:
                raise
            time.sleep(random.uniform(0, 0.05 * 2 ** nr))
