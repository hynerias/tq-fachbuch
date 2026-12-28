#!/usr/bin/env bash
# Baut die alte Umgebung unter /srv/nacht nach (nur in einer Übungsmaschine!)
set -euo pipefail
hier=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p /srv/nacht/{export,tmp,alt,log,sicherung}
cp "$hier/daten/fristen.csv" /srv/nacht/export/
cp "$hier/alt/nacht.sh" /srv/nacht/
touch /srv/nacht/sicherung/kanzlei.tar /srv/nacht/tmp/leer
touch /srv/nacht/log/nacht.log /srv/nacht/log/nacht.log.1
echo "Fertig: /srv/nacht"
