#!/usr/bin/env bash
# Startet das Messlabor. Vorher muss ../container/start.sh gelaufen sein.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
if command -v podman-compose >/dev/null; then podman-compose up -d; else docker compose up -d; fi
echo "Prometheus: http://localhost:9090   Grafana: http://localhost:3000   Alarme: podman logs monitoring_melder_1"
