#!/usr/bin/env bash
# Startet ein Sicherungslager (restic rest-server), in das man nur schreiben darf.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p lager geheim daten
[ -s geheim/restic ] || head -c 24 /dev/urandom | base64 > geheim/restic
chmod 700 geheim
if [ ! -s daten/buchungen.csv ]; then
  echo "nr;schiff;fahrgaeste" > daten/buchungen.csv
  for i in $(seq 1 5000); do echo "$i;Hanne;$((i % 7 + 1))"; done >> daten/buchungen.csv
  printf 'Fahrplan Winter\n' > daten/fahrplan.txt
  head -c 5000000 /dev/urandom > daten/bild.raw
fi
podman network exists sicherung || podman network create sicherung >/dev/null
# --append-only: neue Staende ja, loeschen und ueberschreiben nein
podman run -d --replace --name bak01 --network sicherung -v "$PWD/lager:/data:Z" \
  -e DISABLE_AUTHENTICATION=1 -e OPTIONS="--append-only" docker.io/restic/rest-server:latest >/dev/null
sleep 1
echo "Lager bereit. Weiter mit: ./restic.sh init"
