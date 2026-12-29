#!/usr/bin/env bash
# Baut deb und rpm, legt eine signierte APT-Paketquelle an. Laeuft im Container "bau".
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
aus=ausgabe; quelle="$aus/apt"
rm -rf "$aus"; mkdir -p "$quelle/pool" "$quelle/dists/stabil/main/binary-amd64" "$aus/rpm"
export GNUPGHOME="$PWD/.gnupg-uebung"
mkdir -p "$GNUPGHOME"; chmod 700 "$GNUPGHOME"
gpg -q --list-keys paket@nordkai.example >/dev/null 2>&1 || \
  gpg -q --batch --passphrase '' --quick-gen-key 'Nordkai Uebung <paket@nordkai.example>' ed25519 sign 1y

echo "1. DEB bauen"
dpkg-deb --root-owner-group --build quelle "$quelle/pool/" 

echo "2. RPM bauen und signieren"
rpmbuild -bb --define "_topdir $PWD/$aus/rpmbuild" --define "_sourcedir $PWD/quelle/usr/bin" \
  --define "_rpmdir $PWD/$aus/rpm" morgenrunde.spec >/dev/null 2>&1
rpmsign --define '_gpg_name paket@nordkai.example' --addsign "$aus"/rpm/noarch/*.rpm

echo "3. Verzeichnis der Paketquelle erzeugen und signieren"
cd "$quelle"
apt-ftparchive packages pool > dists/stabil/main/binary-amd64/Packages
gzip -k dists/stabil/main/binary-amd64/Packages
apt-ftparchive -o APT::FTPArchive::Release::Codename=stabil -o APT::FTPArchive::Release::Suite=stabil \
  -o APT::FTPArchive::Release::Components=main -o APT::FTPArchive::Release::Architectures=amd64 \
  release dists/stabil > Release.neu
mv Release.neu dists/stabil/Release
gpg -q --batch --yes --clearsign -o dists/stabil/InRelease dists/stabil/Release
gpg -q --export paket@nordkai.example > nordkai.gpg
echo "Fertig: $quelle"
