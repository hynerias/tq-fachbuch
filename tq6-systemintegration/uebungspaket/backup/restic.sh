#!/usr/bin/env bash
# Ruft restic im Container auf:  ./restic.sh snapshots
cd "$(dirname "$(readlink -f "$0")")" && mkdir -p zurueck
exec podman run --rm --hostname fil01 --network sicherung \
  -v "$PWD/daten:/daten:z" -v "$PWD/zurueck:/zurueck:z" -v "$PWD/geheim:/geheim:ro,z" \
  -e RESTIC_REPOSITORY=rest:http://bak01:8000/fil01 -e RESTIC_PASSWORD_FILE=/geheim/restic \
  docker.io/restic/restic:latest --no-cache "$@"
