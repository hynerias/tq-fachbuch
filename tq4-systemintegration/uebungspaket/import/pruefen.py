"""Altdaten vor dem Import prüfen. Aufruf: python3 pruefen.py deadlines.csv"""
import csv, re, sys
from collections import Counter

MUSTER = {r"\d\d\.\d\d\.\d{4}": "TT.MM.JJJJ", r"\d\d/\d\d/\d{4}": "mit Schrägstrich"}

def art(text):
    for muster, name in MUSTER.items():
        if re.fullmatch(muster, text):
            return name
    return f"unbekannt: {text!r}"

with open(sys.argv[1], encoding="latin-1", newline="") as datei:
    zeilen = list(csv.DictReader(datei, delimiter=";"))

print("Zeilen:", len(zeilen))
for name, anzahl in Counter(art(z["due_date"]) for z in zeilen).most_common():
    print(f"{anzahl:6}  {name}")
