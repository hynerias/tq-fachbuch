#!/usr/bin/env python3
"""Business Impact Analyse: Reihenfolge des Wiederanlaufs berechnen und Ziele pruefen.

python3 bia.py bia.csv      Annahme: ein Team arbeitet einen Dienst nach dem anderen ab.
"""
import csv
import sys


def lade(pfad):
    with open(pfad, encoding="utf-8") as d:
        return {z["dienst"]: z for z in csv.DictReader(d, delimiter=";")}


def reihenfolge(dienste):
    """Kuerzeste Frist zuerst. Was ein Dienst braucht, kommt vor ihm und erbt seine Dringlichkeit."""
    fertig, unterwegs = [], []

    def besuche(name):
        if name in fertig:
            return
        if name in unterwegs:
            sys.exit(f"Kreis in den Abhaengigkeiten: {' -> '.join(unterwegs + [name])}")
        unterwegs.append(name)
        for b in filter(None, dienste[name]["braucht"].split(",")):
            besuche(b)
        unterwegs.pop()
        fertig.append(name)

    for name in sorted(dienste, key=lambda n: (int(dienste[n]["rto_h"]), int(dienste[n]["mtpd_h"]), -int(dienste[n]["schaden_24h"]))):
        besuche(name)
    return fertig


if __name__ == "__main__":
    dienste = lade(sys.argv[1])
    uhr = 0
    print("Nr. Dienst       Beginn  Fertig  RTO    Ziel")
    for i, n in enumerate(reihenfolge(dienste), 1):
        d = dienste[n]
        start, uhr = uhr, uhr + int(d["dauer_min"])
        ok = "ja" if uhr <= int(d["rto_h"]) * 60 else "NEIN"
        print(f"{i:<3} {n:<12} {start // 60:>2}:{start % 60:02d}   {uhr // 60:>2}:{uhr % 60:02d}   {d['rto_h']:>2} h   {ok}")
