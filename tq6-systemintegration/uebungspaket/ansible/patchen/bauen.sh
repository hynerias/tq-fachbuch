#!/usr/bin/env bash
# Baut drei Fassungen des Pakets "fahrplanseite" und legt sie auf web01 und web02 ab.
# 1.0.0 und 1.1.0 sind in Ordnung, 1.2.0 zeigt eine leere Seite. Auf dem Leitrechner starten.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
baue() {   # Version, Inhalt der Seite
  local w="$tmp/w"; rm -rf "$w"; mkdir -p "$w/DEBIAN" "$w/usr/share/fahrplanseite" "$w/etc/nginx/conf.d" "$tmp/quelle"
  printf 'Package: fahrplanseite\nVersion: %s\nArchitecture: all\nDepends: nginx\nMaintainer: Nordkai IT <it@example.org>\nDescription: Fahrplan der Reederei Norderpriel\n' "$1" > "$w/DEBIAN/control"
  printf '#!/bin/sh\nset -e\nsystemctl reload-or-restart nginx || true\n' > "$w/DEBIAN/postinst"; chmod 755 "$w/DEBIAN/postinst"
  printf '<!doctype html><title>Fahrplan %s</title><p>%s</p>\n' "$1" "$2" > "$w/usr/share/fahrplanseite/index.html"
  printf 'server { listen 8088; root /usr/share/fahrplanseite; }\n' > "$w/etc/nginx/conf.d/fahrplan.conf"
  dpkg-deb --root-owner-group -b "$w" "$tmp/quelle/fahrplanseite_$1_all.deb" >/dev/null
}
baue 1.0.0 "Hanne nach Langeriff, alle 45 Minuten"
baue 1.1.0 "Hanne nach Langeriff, alle 45 Minuten. Hunde fahren mit."
baue 1.2.0 ""
cp -r "$tmp/quelle" /tmp/quelle-neu
cd ..
ansible web -b -m file -a "path=/srv/quelle state=directory" >/dev/null
ansible web -b -m copy -a "src=/tmp/quelle-neu/ dest=/srv/quelle/" >/dev/null
rm -rf /tmp/quelle-neu
echo "Drei Fassungen liegen in /srv/quelle auf web01 und web02."
