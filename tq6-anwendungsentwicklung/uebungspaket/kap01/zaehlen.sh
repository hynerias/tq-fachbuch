#!/bin/sh
# Kapitel 1: Welche Seiten der alten Website wurden im März 2030 am häufigsten aufgerufen?
cd "$(dirname "$0")" || exit 1
grep '/Mar/2030' access.log \
  | grep -v -i -E 'bot|crawler|spider' \
  | awk '$9 == 200 {print $7}' \
  | sort | uniq -c | sort -rn | head
