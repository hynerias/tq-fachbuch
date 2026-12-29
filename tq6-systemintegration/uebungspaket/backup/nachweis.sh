#!/usr/bin/env bash
# Die Null am Ende von 3-2-1-1-0: Sicherung zurueckholen und vergleichen
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p zurueck; find zurueck -mindepth 1 -delete
beginn=$(date +%s)
./restic.sh check --read-data-subset=20% >/dev/null
./restic.sh restore latest --target /zurueck >/dev/null
abweichungen=$(diff -rq daten zurueck/daten | wc -l || true)
dauer=$(( $(date +%s) - beginn ))
alter=$(( ( $(date +%s) - $(date -d "$(./restic.sh snapshots latest --json | grep -oP '"time":"\K[^"]+' | tail -1)" +%s) ) / 60 ))
echo "$(date '+%Y-%m-%d %H:%M');$(find zurueck/daten -type f | wc -l) Dateien;$abweichungen Abweichungen;Stand $alter Minuten alt;$dauer Sekunden" | tee -a nachweis.csv
[ "$abweichungen" -eq 0 ] && [ "$alter" -lt 1560 ]     # hoechstens 26 Stunden
