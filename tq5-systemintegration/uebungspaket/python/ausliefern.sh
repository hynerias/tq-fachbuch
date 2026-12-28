#!/usr/bin/env bash
# Legt eine Ausgabe neben die alte und schaltet erst nach dem Probelauf um.
set -Eeuo pipefail
version=${1:?Version fehlt}
paket=$(realpath "${2:?Paket fehlt}")
basis=${BASIS:-/opt/nachtlauf}
konfig=${KONFIG:-/etc/nachtlauf.toml}

neu=$basis/$version
python3 -m venv "$neu"
"$neu/bin/pip" install --quiet --no-index "$paket"
"$neu/bin/nachtlauf" --konfig "$konfig" --trocken > /dev/null || code=$?
if [ "${code:-0}" -ge 2 ]; then
    echo "Probelauf gescheitert, $(basename "$(readlink "$basis/aktuell")") bleibt aktiv" >&2
    rm -rf "$neu"
    exit 1
fi
ln -sfn "$neu" "$basis/aktuell"
echo "aktiv: $version"
