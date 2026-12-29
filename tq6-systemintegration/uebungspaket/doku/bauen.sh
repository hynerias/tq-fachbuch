#!/usr/bin/env bash
# Prueft die CMDB, erzeugt die Seiten und baut das Handbuch nach ausgabe/. Alles im Container.
set -euo pipefail
cd "$(dirname "$0")"
podman run --rm -v "$PWD":/doku:Z -w /doku docker.io/library/python:3.13-slim sh -ec '
  pip install -q --root-user-action=ignore --disable-pip-version-check "mkdocs[i18n]==1.6.1" pyyaml
  python cmdb.py pruefen
  python cmdb.py seiten docs/systeme
  mkdocs build --strict --site-dir ausgabe
  echo "Handbuch: ausgabe/index.html, $(find ausgabe -name "*.html" | wc -l) Seiten"'
