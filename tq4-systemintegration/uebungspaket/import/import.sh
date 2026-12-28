#!/bin/bash
# Kapitel 14: Import der Altdaten. Aufruf: bash import.sh kanzlei
set -euo pipefail
DB="${1:?Name der Datenbank fehlt}"
PROTOKOLL="import_$(date +%Y%m%d_%H%M%S).log"
cd "$(dirname "$0")"
{
  echo "Beginn $(date '+%d.%m.%Y %H:%M:%S'), Datenbank $DB"
  sha256sum --check pruefsummen.txt
  psql -X -v ON_ERROR_STOP=1 -d "$DB" -1 -f 01_roh.sql
  psql -X -v ON_ERROR_STOP=1 -d "$DB" -f 02_bereinigen.sql
  echo "Ende $(date '+%d.%m.%Y %H:%M:%S'), ohne Fehler"
} 2>&1 | tee "$PROTOKOLL"
