#!/usr/bin/env python3
"""Dynamisches Inventar: liest ../inventar/inventar.csv und liefert JSON fuer Ansible."""
import csv
import json
import pathlib
import sys

DATEI = pathlib.Path(__file__).resolve().parent.parent / "inventar" / "inventar.csv"


def baue():
    inventar = {"_meta": {"hostvars": {}}}
    with open(DATEI, encoding="utf-8") as datei:
        for z in csv.DictReader(datei, delimiter=";"):
            familie = "windows" if "Windows" in z["system"] else "linux"
            for gruppe in (familie, z["typ"].lower()):
                inventar.setdefault(gruppe, {"hosts": []})["hosts"].append(z["name"])
            inventar["_meta"]["hostvars"][z["name"]] = {"ansible_host": z["ip"], "dienst": z["dienst"]}
    return inventar


if __name__ == "__main__":
    if "--host" in sys.argv:
        print("{}")
    else:
        print(json.dumps(baue(), indent=2, ensure_ascii=False))
