"""Zählt fehlgeschlagene Anmeldungen je Adresse in einem Access-Log."""
import re
import sys
from collections import Counter

ZEILE = re.compile(
    r'(?P<ip>\S+) \S+ \S+ \[(?P<zeit>[^\]]+)\] '
    r'"(?P<methode>[A-Z]+) (?P<pfad>\S+) [^"]*" '
    r'(?P<status>\d{3}) (?P<bytes>\d+|-)'
)


def werte_aus(zeilen):
    """Liefert (Zähler je Adresse, Anzahl unlesbarer Zeilen)."""
    fehlversuche, unlesbar = Counter(), 0
    for zeile in zeilen:
        treffer = ZEILE.match(zeile)
        if treffer is None:
            unlesbar += 1
        elif treffer["status"] == "401":
            fehlversuche[treffer["ip"]] += 1
    return fehlversuche, unlesbar


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8", errors="replace") as datei:
        zaehler, unlesbar = werte_aus(datei)
    for ip, anzahl in zaehler.most_common(3):
        print(f"{ip:<16} {anzahl:>4}")
    print(f"unlesbare Zeilen: {unlesbar}")
