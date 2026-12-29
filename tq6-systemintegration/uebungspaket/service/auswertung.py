#!/usr/bin/env python3
"""Macht aus vielen Vorfaellen wenige Probleme.  Aufruf: auswertung.py vorgaenge.csv [Grenze]"""
import csv, sys
from collections import defaultdict
from datetime import datetime as D

grenze = int(sys.argv[2]) if len(sys.argv) > 2 else 3
gruppen = defaultdict(list)
for z in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    a, e = (D.strptime(z[k], "%Y-%m-%d %H:%M") for k in ("beginn", "ende"))
    gruppen[z["dienst"], z["kategorie"]].append((e - a).total_seconds() / 60)

alle = [m for g in gruppen.values() for m in g]
print(f"{len(alle)} Vorfaelle, mittlere Dauer {sum(alle) / len(alle):.0f} Minuten\n")
print(f"{'Dienst':<9}{'Art':<11}{'Anzahl':>6}{'Summe':>8}{'Mittel':>8}")
for (d, k), m in sorted(gruppen.items(), key=lambda x: -sum(x[1])):
    hinweis = "  <- Problem eroeffnen" if len(m) >= grenze else ""
    print(f"{d:<9}{k:<11}{len(m):>6}{sum(m):>8.0f}{sum(m) / len(m):>8.0f}{hinweis}")
