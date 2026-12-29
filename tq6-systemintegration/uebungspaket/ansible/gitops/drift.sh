#!/usr/bin/env bash
# Vergleicht die Server mit dem Code, aendert nichts. Exit-Code 0 = gleich, 1 = Abweichung, 2 = Fehler
set -uo pipefail
cd "${1:-/arbeit}" || exit 2
export ANSIBLE_DEPRECATION_WARNINGS=False ANSIBLE_STDOUT_CALLBACK=json
bericht=$(mktemp); trap 'rm -f "$bericht"' EXIT
ansible-playbook playbooks/standort.yml --check > "$bericht" 2>/dev/null || { echo "Lauf gescheitert"; exit 2; }
python3 -I - "$bericht" <<'P'
import json
import sys

with open(sys.argv[1], encoding='utf-8') as datei:
    bericht = json.load(datei)
funde = 0
for spiel in bericht["plays"]:
    for aufgabe in spiel["tasks"]:
        for rechner, ergebnis in aufgabe["hosts"].items():
            if ergebnis.get("changed"):
                funde += 1
                print(f"ABWEICHUNG  {rechner:<8} {aufgabe['task']['name']}")
print(f"{funde} Abweichungen auf {len(bericht['stats'])} Servern")
sys.exit(1 if funde else 0)
P
