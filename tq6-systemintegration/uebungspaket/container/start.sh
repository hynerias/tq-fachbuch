#!/usr/bin/env bash
# Startet den Fahrplan mit vier Diensten. Braucht podman-compose oder docker compose.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
mkdir -p geheim
[ -s geheim/db_kennwort.txt ] || head -c 24 /dev/urandom | base64 | tr -d '/+=\n' > geheim/db_kennwort.txt
# Der Ordner ist nur fuer Sie, die Datei muss im Container lesbar sein
chmod 700 geheim; chmod 644 geheim/db_kennwort.txt
if command -v chcon >/dev/null; then chcon -t container_file_t geheim/db_kennwort.txt 2>/dev/null || true; fi
if command -v podman-compose >/dev/null; then podman-compose up -d --build; else docker compose up -d --build; fi
