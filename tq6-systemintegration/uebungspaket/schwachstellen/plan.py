#!/usr/bin/env python3
"""Macht aus einer Liste von Funden einen Plan: Was zuerst, bis wann?

python3 plan.py funde.csv
"""
import csv
import sys

from cvss import grundwert, stufe

FRIST = {"kritisch": 7, "hoch": 14, "mittel": 30, "niedrig": 90, "keine": 180}


def frist(f):
    """Tage bis zur Behebung. Ausnutzung schlaegt Punktzahl."""
    w = grundwert(f["vektor"])
    tage = FRIST[stufe(w)]
    if f["ausgenutzt"] == "ja":
        tage = 2
    elif f["von_aussen"] == "ja":
        tage = min(tage, 7)
    return tage, -w


def plan(pfad):
    with open(pfad, encoding="utf-8") as d:
        funde = list(csv.DictReader(d, delimiter=";"))
    return sorted(funde, key=frist)


if __name__ == "__main__":
    print("Rang Server   CVSS  Tage  Massnahme          Fund")
    for i, f in enumerate(plan(sys.argv[1]), 1):
        m = "aktualisieren" if f["korrektur"] == "ja" else "abschirmen"
        w = f"{grundwert(f['vektor']):.1f}".replace(".", ",")
        print(f"{i:<4} {f['server']:<8} {w:>4}  {frist(f)[0]:>4}  {m:<17}  {f['fund']}")
