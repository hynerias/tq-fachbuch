#!/usr/bin/env python3
"""Protokoll mit Pruefsummenkette: Jede Zeile enthaelt die Pruefsumme der vorigen."""
import datetime
import hashlib
import json
import sys


def lies(pfad):
    try:
        with open(pfad, encoding="utf-8") as datei:
            return [zeile.rstrip("\n") for zeile in datei if zeile.strip()]
    except FileNotFoundError:
        return []


def schreiben(pfad, commit, autor, freigabe, ergebnis):
    zeilen = lies(pfad)
    vorher = hashlib.sha256(zeilen[-1].encode()).hexdigest() if zeilen else "0" * 64
    eintrag = {
        "zeit": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
        "commit": commit[:12], "autor": autor, "freigabe": freigabe,
        "ergebnis": ergebnis, "vorher": vorher,
    }
    with open(pfad, "a", encoding="utf-8") as datei:
        datei.write(json.dumps(eintrag, ensure_ascii=False) + "\n")


def pruefen(pfad):
    vorher = "0" * 64
    for nummer, zeile in enumerate(lies(pfad), 1):
        if json.loads(zeile)["vorher"] != vorher:
            print(f"KETTE GERISSEN vor Zeile {nummer}")
            return 1
        vorher = hashlib.sha256(zeile.encode()).hexdigest()
    print(f"{len(lies(pfad))} Eintraege, Kette vollstaendig")
    return 0


if __name__ == "__main__":
    if sys.argv[1] == "schreiben":
        schreiben(*sys.argv[2:])
    else:
        sys.exit(pruefen(sys.argv[2]))
