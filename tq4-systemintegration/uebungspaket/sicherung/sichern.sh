#!/bin/bash
# Nächtliche Sicherung der Datenbank kanzlei: abziehen, prüfen, verschlüsseln, ablegen
set -euo pipefail
DB=${DB:-kanzlei}; ZIEL=${ZIEL:-/srv/sicherung}; SCHLUESSEL=${SCHLUESSEL:-sicherung@albers.internal}
umask 077
STAND=$(date +%Y-%m-%d_%H%M); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
pg_dump -U sicherung -Fc -d "$DB" -f "$T/$DB.dump"
pg_dumpall -U sicherung --globals-only --no-role-passwords -f "$T/rollen.sql"
pg_restore --list "$T/$DB.dump" > "$T/inhalt.txt"
grep -q 'TABLE DATA public frist ' "$T/inhalt.txt" || { echo "FEHLER: Tabelle frist fehlt"; exit 1; }
tar -C "$T" -cf - . | gpg --batch --yes --trust-model always -r "$SCHLUESSEL" -e -o "$ZIEL/${DB}_$STAND.tar.gpg.teil"
mv "$ZIEL/${DB}_$STAND.tar.gpg.teil" "$ZIEL/${DB}_$STAND.tar.gpg"
(cd "$ZIEL" && sha256sum "${DB}_$STAND.tar.gpg" > "${DB}_$STAND.sha256")
find "$ZIEL" -name "${DB}_*" -mtime +14 -delete
date +%s > "$ZIEL/letzte_sicherung"
echo "OK $STAND $(stat -c %s "$ZIEL/${DB}_$STAND.tar.gpg") Byte"
