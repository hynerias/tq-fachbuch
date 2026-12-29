#!/usr/bin/env bash
# Traefik mit TLS vor dem Fahrplan. Eigene kleine CA, nur fuer Uebungen.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p zert
if [ ! -f zert/ca.crt ]; then
  openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 90 -subj "/CN=Labor-CA" \
    -keyout zert/ca.key -out zert/ca.crt 2>/dev/null
  openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -subj "/CN=buchung.localhost" \
    -keyout zert/server.key -out zert/server.csr 2>/dev/null
  openssl x509 -req -in zert/server.csr -CA zert/ca.crt -CAkey zert/ca.key -days 47 \
    -extfile <(echo "subjectAltName=DNS:buchung.localhost") -out zert/server.crt 2>/dev/null
fi
podman run -d --replace --name tuer --network fahrplan_vorn -p 127.0.0.1:8443:8443 -p 127.0.0.1:8081:8081 \
  -v ./traefik.yml:/etc/traefik/traefik.yml:ro,Z -v ./regeln.yml:/etc/traefik/regeln.yml:ro,Z -v ./zert:/zert:ro,Z \
  docker.io/library/traefik:v3 >/dev/null
echo "https://buchung.localhost:8443/"
