#!/usr/bin/env bash
# Stuendlich: sichern, probeweise zurueckholen, erst dann Erfolg melden.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
ziel=${1:-./lager}; db=${2:-brotzeit_db_1}
mkdir -p "$ziel"
datei="$ziel/brotzeit-$(date +%Y%m%d-%H%M%S).dump"
trap 'rm -f "$datei.teil"; echo "FEHLER: Sicherung gescheitert (Zeile $LINENO)" >&2' ERR

podman exec "$db" pg_dump -U brotzeit -Fc brotzeit > "$datei.teil"
soll=$(podman exec "$db" psql -U brotzeit -Atc "select count(*) from bestellung" brotzeit)

# Probe in einer eigenen Datenbank
podman exec -e PGOPTIONS=--client-min-messages=warning "$db" dropdb -U brotzeit --if-exists probe
podman exec "$db" createdb -U brotzeit probe
podman exec -i "$db" pg_restore -U brotzeit -d probe < "$datei.teil"
ist=$(podman exec "$db" psql -U brotzeit -Atc "select count(*) from bestellung" probe)
podman exec "$db" dropdb -U brotzeit probe
(( ist > 0 && ist <= soll ))       # waehrend der Sicherung duerfen neue dazukommen

mv "$datei.teil" "$datei"
printf 'sicherung_zuletzt_sekunden %s\n' "$(date +%s)" > "$ziel/sicherung.prom"
echo "gut: $ist Bestellungen, $(stat -c %s "$datei") Byte, $(basename "$datei")"
