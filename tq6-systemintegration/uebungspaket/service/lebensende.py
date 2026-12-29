#!/usr/bin/env python3
"""Vergleicht das Inventar mit dem Ende der Unterstuetzung.
Aufruf: lebensende.py ../inventar/inventar.csv lebensende.csv [Stichtag JJJJ-MM-TT]"""
import csv, sys
from datetime import date

inventar, enden = (list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";")) for f in sys.argv[1:3])
heute = date.fromisoformat(sys.argv[3]) if len(sys.argv) > 3 else date.today()
ende = {z["system"]: date.fromisoformat(z["ende"]) for z in enden}
zeilen, unbekannt = [], []
for r in inventar:
    if r["system"] in ende:
        zeilen.append(((ende[r["system"]] - heute).days, r["name"], r["system"]))
    else:
        unbekannt.append(r["name"])
print(f"{'Rest':>6}  {'Name':<9}{'System':<21}Lage")
for tage, name, system in sorted(zeilen):
    lage = "ABGELAUFEN" if tage < 0 else "Ersatz planen" if tage < 365 else "in Ordnung"
    print(f"{tage:>6}  {name:<9}{system:<21}{lage}")
print("Kein Datum bekannt:", ", ".join(unbekannt) or "nichts")
