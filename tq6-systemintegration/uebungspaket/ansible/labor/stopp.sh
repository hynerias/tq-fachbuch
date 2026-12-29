#!/usr/bin/env bash
# Entfernt das Uebungslabor vollstaendig. Die Dateien auf Ihrem Rechner bleiben.
podman rm -f -t 0 leit web01 web02 db01 test01
podman network rm norderpriel
