#!/usr/bin/env python3
"""Vergleicht die Inventarliste mit einem Netzscan (nmap -sn -oG)."""
import csv
import re
import sys


def lies_inventar(pfad):
    with open(pfad, encoding="utf-8") as datei:
        return {z["ip"]: z["name"] for z in csv.DictReader(datei, delimiter=";")}


def lies_scan(pfad):
    with open(pfad, encoding="utf-8") as datei:
        treffer = re.findall(r"^Host: (\S+) \(([^)]*)\)\s+Status: Up", datei.read(), re.M)
    return {ip: name.split(".")[0] or "?" for ip, name in treffer}


def main():
    liste, netz = lies_inventar(sys.argv[1]), lies_scan(sys.argv[2])
    print(f"Liste: {len(liste)}  Netz: {len(netz)}")
    for ip in sorted(liste.keys() - netz.keys()):
        print(f"FEHLT IM NETZ    {ip:<12} {liste[ip]}")
    for ip in sorted(netz.keys() - liste.keys()):
        print(f"FEHLT IN LISTE   {ip:<12} {netz[ip]}")
    return 1 if liste.keys() != netz.keys() else 0


if __name__ == "__main__":
    sys.exit(main())
