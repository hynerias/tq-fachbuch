"""Umsatzdatei für die Kanzlei. Aufruf: python3 export_umsatz.py 2028-11 [zielordner]"""
import csv
import hashlib
import os
import sys
from decimal import Decimal
from pathlib import Path

import psycopg

KOPF = ["datum", "filiale", "bestellungen", "brutto", "netto", "steuer"]
SQL = """
SELECT b.abholung, f.kuerzel, count(DISTINCT b.bestellung_id), sum(bp.menge * bp.einzelpreis)
FROM bestellung b
JOIN filiale f USING (filiale_id)
JOIN bestellposition bp USING (bestellung_id)
WHERE b.status = 'abgeholt'
  AND b.abholung >= %(von)s::date AND b.abholung < %(von)s::date + INTERVAL '1 month'
GROUP BY b.abholung, f.kuerzel
ORDER BY b.abholung, f.kuerzel
"""


def deutsch(betrag: Decimal) -> str:
    return f"{betrag:.2f}".replace(".", ",")


def exportieren(db, monat: str, ordner: Path) -> tuple[Path, int, Decimal]:
    ziel = ordner / f"umsatz_{monat}.csv"
    vorlaeufig = ziel.with_suffix(".teil")
    zeilen, summe = 0, Decimal(0)
    with open(vorlaeufig, "w", encoding="cp1252", newline="") as datei:
        schreiber = csv.writer(datei, delimiter=";")
        schreiber.writerow(KOPF)
        for tag, filiale, anzahl, brutto in db.execute(SQL, {"von": monat + "-01"}):
            netto = round(brutto / Decimal("1.07"), 2)
            schreiber.writerow([tag.strftime("%d.%m.%Y"), filiale, anzahl,
                                deutsch(brutto), deutsch(netto), deutsch(brutto - netto)])
            zeilen += 1
            summe += brutto
        schreiber.writerow(["ENDE", zeilen, deutsch(summe)])
    vorlaeufig.replace(ziel)
    pruefsumme = hashlib.sha256(ziel.read_bytes()).hexdigest()
    ziel.with_suffix(".sha256").write_text(f"{pruefsumme}  {ziel.name}\n")
    return ziel, zeilen, summe


if __name__ == "__main__":
    with psycopg.connect(os.environ["BACKBUCH_DSN"]) as db:
        db.isolation_level = psycopg.IsolationLevel.REPEATABLE_READ
        db.read_only = True
        ziel, zeilen, summe = exportieren(db, sys.argv[1], Path(sys.argv[2] if len(sys.argv) > 2 else "."))
    print(f"{ziel.name}: {zeilen} Zeilen, {deutsch(summe)} Euro")
