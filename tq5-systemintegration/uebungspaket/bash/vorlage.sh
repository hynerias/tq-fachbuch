#!/usr/bin/env bash
# Zweck:   Vorlage für Skripte im Betrieb
# Aufruf:  vorlage.sh ORDNER
# Exit:    0 = in Ordnung, 1 = Fehler, 2 = falscher Aufruf
set -euo pipefail

readonly NAME=${0##*/}
melde()  { printf '%s %s: %s\n' "$(date '+%F %T')" "$NAME" "$*" >&2; }
abbruch() { melde "FEHLER: $*"; exit 1; }

[[ $# -eq 1 ]] || { echo "Aufruf: $NAME ORDNER" >&2; exit 2; }
ordner=$1
[[ -d $ordner ]] || abbruch "$ordner ist kein Ordner"

arbeit=$(mktemp -d)
trap 'rm -rf -- "$arbeit"' EXIT

find "$ordner" -maxdepth 1 -type f > "$arbeit/dateien.txt"
melde "$(wc -l < "$arbeit/dateien.txt") Dateien in $ordner"
