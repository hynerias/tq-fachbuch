#!/bin/bash
# Rücksicherung proben: neueste Sicherung in eine Probedatenbank einspielen und zählen
set -euo pipefail
ZIEL=${ZIEL:-/srv/sicherung}; DB=${DB:-kanzlei}; PROBE=${DB}_probe
N=$(ls -t "$ZIEL/$DB"_*.tar.gpg | head -1); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
(cd "$ZIEL" && sha256sum -c "$(basename "$N" .tar.gpg).sha256")
gpg --batch --quiet -d "$N" | tar -C "$T" -xf -
START=$(date +%s)
dropdb --if-exists "$PROBE"; createdb "$PROBE"
pg_restore --exit-on-error --no-owner -j 2 -d "$PROBE" "$T/$DB.dump"
psql -XAt -d "$PROBE" -c "SELECT 'Mandanten: ' || (SELECT count(*) FROM mandant) || ', Fristen: ' || (SELECT count(*) FROM frist)"
echo "Rücksicherung in $(( $(date +%s) - START )) s"
