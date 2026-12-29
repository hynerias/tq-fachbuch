#!/usr/bin/env bash
# Laedt fuenf Tage erzeugte Messwerte nach Prometheus (rueckwirkend)
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
python3 erzeuge.py > werte.om
podman cp werte.om monitoring_prometheus_1:/tmp/werte.om
podman exec monitoring_prometheus_1 promtool tsdb create-blocks-from openmetrics /tmp/werte.om /prometheus
rm werte.om
podman restart monitoring_prometheus_1 >/dev/null
