#!/usr/bin/env bash
# Eigene Registry mit TLS und Anmeldung, nur auf diesem Rechner erreichbar
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p daten zert vertrauen
if [ ! -f zert/domain.crt ]; then
  openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 90 -subj "/CN=localhost" \
    -addext "subjectAltName=DNS:localhost" -keyout zert/domain.key -out zert/domain.crt 2>/dev/null
fi
cp zert/domain.crt vertrauen/ca.crt
kennwort=$(head -c 18 /dev/urandom | base64 | tr -d '/+=\n')
podman run -q --rm --entrypoint htpasswd docker.io/library/httpd:2-alpine -Bbn bau "$kennwort" > zert/htpasswd
podman run -d --replace --name lager -p 127.0.0.1:5000:5000 \
  -v ./daten:/var/lib/registry:Z -v ./zert:/zert:ro,Z \
  -e REGISTRY_HTTP_TLS_CERTIFICATE=/zert/domain.crt -e REGISTRY_HTTP_TLS_KEY=/zert/domain.key \
  -e REGISTRY_AUTH=htpasswd -e REGISTRY_AUTH_HTPASSWD_REALM=Lager -e REGISTRY_AUTH_HTPASSWD_PATH=/zert/htpasswd \
  -e REGISTRY_STORAGE_DELETE_ENABLED=true docker.io/library/registry:2 >/dev/null
echo "$kennwort" | podman login --cert-dir vertrauen -u bau --password-stdin localhost:5000
