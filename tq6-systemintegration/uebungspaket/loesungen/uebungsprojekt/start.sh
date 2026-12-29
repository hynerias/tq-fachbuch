#!/usr/bin/env bash
# Legt das Kennwort an und startet den Stapel. Ende: podman-compose down -v
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p geheim
[ -s geheim/db_kennwort.txt ] || head -c 24 /dev/urandom | base64 > geheim/db_kennwort.txt
chmod 700 geheim; chmod 644 geheim/db_kennwort.txt      # der Ordner schuetzt, die Datei liest der Container
command -v chcon >/dev/null && chcon -t container_file_t geheim/db_kennwort.txt 2>/dev/null || true
podman-compose up -d
