#!/usr/bin/env bash
# Maskierte Kopie zum Nachstellen. Aufruf: bash kopie.sh backbuch backbuch_maske
set -euo pipefail
quelle=$1; ziel=$2
hier=$(cd "$(dirname "$0")" && pwd)
[[ $ziel == *maske* && $ziel != "$quelle" ]] || { echo "Ziel muss *maske* heißen"; exit 1; }
arbeit=$(mktemp -d); trap 'rm -rf "$arbeit"' EXIT      # der Dump verschwindet immer
pg_dump --format=custom --no-owner --no-privileges --file="$arbeit/quelle.dump" "$quelle"
dropdb --if-exists "$ziel"; createdb "$ziel"
pg_restore --dbname="$ziel" --no-owner --exit-on-error "$arbeit/quelle.dump"
salz=$(openssl rand -hex 32)
psql -q -d "$ziel" -v ON_ERROR_STOP=1 -v salz="$salz" -f "$hier/../maskieren.sql"
psql -q -d "$ziel" -c "ANALYZE"
echo "$ziel ist bereit und maskiert"
