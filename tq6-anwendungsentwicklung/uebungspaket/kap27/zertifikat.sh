#!/bin/sh
# Übungszertifikat für shop.test, selbst unterschrieben. Nie im Betrieb benutzen.
cd "$(dirname "$0")/nginx" || exit 1
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=shop.test" \
  -addext "subjectAltName=DNS:shop.test" -keyout k.pem -out c.pem
chmod 644 k.pem      # NGINX im Container muss ihn lesen können
