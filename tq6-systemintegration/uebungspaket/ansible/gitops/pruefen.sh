#!/usr/bin/env bash
# Die Pruefstufe der Pipeline. Laeuft gleich auf jedem Rechner. Exit-Code 0 = gruen.
set -uo pipefail
rot=0
stufe() { # Name, Befehl ...
  local name="$1"; shift
  if ausgabe=$("$@" 2>&1); then printf 'GRUEN  %s\n' "$name"
  else printf 'ROT    %s\n%s\n' "$name" "$ausgabe" | head -12; rot=1; fi
}
stufe "YAML-Regeln"   yamllint -d relaxed playbooks roles inventories/labor/hosts.yml
stufe "Schreibweise"  ansible-playbook playbooks/standort.yml --syntax-check
stufe "Ansible-Lint"  ansible-lint -q playbooks/standort.yml
stufe "Geheimnisse"   bash -c '! grep -rnEi "(kennwort|password|token): *\"?[A-Za-z0-9]" inventories roles playbooks'
exit "$rot"
