#!/bin/sh
# Kapitel 30: umschalten.sh blau|gruen
set -eu
ziel=${1:-}
case "$ziel" in blau|gruen) ;; *) echo "Aufruf: umschalten.sh blau|gruen" >&2; exit 2 ;; esac
cd "$(dirname "$0")/../kap27"
compose=${COMPOSE:-docker compose}

# Ist die neue Seite gesund? Sonst bleibt alles, wie es ist.
$compose exec -T "shop-$ziel" wget -qO- http://127.0.0.1:3000/gesund >/dev/null \
  || { echo "shop-$ziel ist nicht gesund. Es bleibt alles beim Alten." >&2; exit 1; }

cp nginx/upstream.conf nginx/upstream.alt
echo "upstream shop { server shop-$ziel:3000; }" > nginx/upstream.conf
if $compose exec -T web nginx -t; then
  $compose exec -T web nginx -s reload
  rm nginx/upstream.alt
  echo "aktiv: $ziel"
else
  cat nginx/upstream.alt > nginx/upstream.conf
  rm nginx/upstream.alt
  exit 1
fi
