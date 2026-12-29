#!/usr/bin/env python3
"""Durchlaufzeit, Arbeitszeit und Prozesseffizienz je Vorgang."""
import csv
import sys
from collections import defaultdict
from datetime import datetime

FORMAT = "%Y-%m-%d %H:%M"
gruppen = defaultdict(list)
with open(sys.argv[1], encoding="utf-8") as datei:
    for z in csv.DictReader(datei, delimiter=";"):
        dauer = datetime.strptime(z["ende"], FORMAT) - datetime.strptime(z["eingang"], FORMAT)
        gruppen[z["vorgang"]].append((dauer.total_seconds() / 3600, int(z["arbeit_min"]) / 60))

print(f"{'Vorgang':<27}{'Zahl':>5}{'Durchlauf':>12}{'Arbeit':>9}{'Effizienz':>11}")
for name, werte in sorted(gruppen.items(), key=lambda g: -len(g[1])):
    durchlauf = sum(w[0] for w in werte) / len(werte)
    arbeit = sum(w[1] for w in werte) / len(werte)
    print(f"{name:<27}{len(werte):>5}{durchlauf:>10.1f} h{arbeit:>7.2f} h{arbeit / durchlauf:>10.1%}")
