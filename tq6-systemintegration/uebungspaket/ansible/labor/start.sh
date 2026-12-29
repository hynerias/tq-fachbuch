#!/usr/bin/env bash
# Baut das Uebungslabor auf: ein Leitrechner, vier Zielserver. Braucht Podman.
set -Eeuo pipefail
cd "$(dirname "$(readlink -f "$0")")"
netz=norderpriel
[ -f schluessel ] || ssh-keygen -q -t ed25519 -N '' -C labor -f schluessel
podman build -q -t labor-leit -f Containerfile.leit . >/dev/null
podman build -q -t labor-ziel -f Containerfile.ziel . >/dev/null
podman network exists "$netz" || podman network create --subnet 10.6.0.0/24 "$netz" >/dev/null
starte_ziel() {
  podman run -d --replace --name "$1" --hostname "$1" --network "$netz" --ip "$2" \
    --cap-add AUDIT_WRITE,NET_ADMIN labor-ziel >/dev/null
  podman cp schluessel.pub "$1:/home/automatik/.ssh/authorized_keys"
  # Jeder Server bekommt eigene Hostschluessel, sonst waeren alle vier Klone
  podman exec "$1" bash -c 'chown automatik: /home/automatik/.ssh/authorized_keys
    rm -f /etc/ssh/ssh_host_*; ssh-keygen -q -A; systemctl restart ssh 2>/dev/null || true'
}
starte_ziel web01 10.6.0.11
starte_ziel web02 10.6.0.12
starte_ziel db01 10.6.0.13
starte_ziel test01 10.6.0.61
podman run -d --replace --name leit --hostname leit --network "$netz" --ip 10.6.0.5 \
  -v "$PWD/..:/arbeit:Z" labor-leit >/dev/null
podman exec leit bash -c 'install -d -m 700 ~/.ssh && install -m 600 labor/schluessel ~/.ssh/id_ed25519
  for i in $(seq 30); do
    ssh-keyscan -t ed25519 web01 web02 db01 test01 2>/dev/null | grep -v "^#" > ~/.ssh/known_hosts
    [ "$(wc -l < ~/.ssh/known_hosts)" -eq 4 ] && exit 0; sleep 1
  done; echo "Nicht alle Zielserver antworten." >&2; exit 1'
echo "Labor laeuft. Weiter mit: podman exec -it leit bash"
