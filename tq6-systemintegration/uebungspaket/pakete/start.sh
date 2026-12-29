#!/usr/bin/env bash
# Startet den Bau-Container im Labornetz. Das Labor aus dem Ordner ansible muss laufen.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
podman build -q -t labor-bau -f Containerfile.bau . >/dev/null
podman run -d --replace --name bau --network norderpriel --ip 10.6.0.41 \
  -v "$PWD:/arbeit:Z" labor-bau sleep infinity >/dev/null
podman exec bau ./bauen.sh
podman exec -d -w /arbeit/ausgabe/apt bau python3 -m http.server 80
echo "Paketquelle: http://10.6.0.41/"
