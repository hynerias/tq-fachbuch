#!/usr/bin/env bash
# Startet Loki und Alloy. Vorher ../monitoring/start.sh starten (Grafana, Netz).
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
[ -s beispiele/reederei.log ] || (cd beispiele && python3 erzeuge.py)
if command -v podman-compose >/dev/null; then podman-compose up -d; else docker compose up -d; fi
