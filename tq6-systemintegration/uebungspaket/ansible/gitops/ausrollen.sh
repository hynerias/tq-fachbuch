#!/usr/bin/env bash
# Rollt genau einen freigegebenen Stand aus und schreibt ein Protokoll.
# Aufruf: ausrollen.sh STAND FREIGEBER   (STAND = Commit oder Tag im Zweig main)
set -Eeuo pipefail
stand="${1:?Stand fehlt}"; freigabe="${2:?Freigeber fehlt}"
quelle=/git/server.git; protokoll=/git/protokoll.jsonl
commit=$(git -C "$quelle" rev-parse --verify "$stand^{commit}")
git -C "$quelle" merge-base --is-ancestor "$commit" main || { echo "Nicht in main: abgelehnt"; exit 1; }
autor=$(git -C "$quelle" log -1 --format=%an "$commit")
[ "$autor" != "$freigabe" ] || { echo "Vier-Augen-Prinzip: $autor darf eigene Aenderungen nicht freigeben"; exit 1; }
ordner=$(mktemp -d); trap 'rm -rf "$ordner"' EXIT
git -C "$quelle" archive "$commit" | tar -x -C "$ordner"
mkdir -p "$ordner/labor"; cp /arbeit/labor/vault-kennwort "$ordner/labor/"
cd "$ordner"
ergebnis=erfolgreich
ANSIBLE_DEPRECATION_WARNINGS=False ansible-playbook playbooks/standort.yml | tail -7 || ergebnis=gescheitert
python3 -I /arbeit/gitops/protokoll.py schreiben "$protokoll" "$commit" "$autor" "$freigabe" "$ergebnis"
[ "$ergebnis" = erfolgreich ]
