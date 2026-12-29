#!/usr/bin/env bash
# Kleine Pruefung nach dem Vorbild der CIS-Benchmarks. Aendert nichts.
set -uo pipefail
ok=0; alle=0
pruefe() {   # Beschreibung, Befehl
  alle=$((alle + 1))
  if bash -c "$2" >/dev/null 2>&1; then ok=$((ok + 1)); echo "ja    $1"; else echo "NEIN  $1"; fi
}
ssh_wert() { echo "sshd -T | grep -qix '$1'"; }
pruefe "SSH: keine Anmeldung als root"        "$(ssh_wert 'permitrootlogin no')"
pruefe "SSH: keine Kennwoerter"               "$(ssh_wert 'passwordauthentication no')"
pruefe "SSH: hoechstens drei Versuche"        "$(ssh_wert 'maxauthtries 3')"
pruefe "SSH: kein X11"                        "$(ssh_wert 'x11forwarding no')"
pruefe "SSH: keine Tunnel"                    "$(ssh_wert 'allowtcpforwarding no')"
pruefe "Firewall: Standard ist verwerfen"     "nft list chain inet filter input | grep -q 'policy drop'"
pruefe "Kernel: Einstellungen abgelegt"       "test -s /etc/sysctl.d/60-haertung.conf"
pruefe "Rechte: umask 027"                    "grep -q '^UMASK 027' /etc/login.defs"
pruefe "Rechte: /etc/shadow nicht lesbar"     "! runuser -u nobody -- cat /etc/shadow"
pruefe "Rechte: keine Datei fuer alle schreibbar" "! find /etc /usr -xdev -type f -perm -0002 | grep -q ."
pruefe "Konten: nur root hat Nummer 0"        "test \$(awk -F: '\$3==0' /etc/passwd | wc -l) -eq 1"
pruefe "Konten: keins ohne Kennwortsperre"    "! awk -F: '\$2==\"\"' /etc/shadow | grep -q ."
pruefe "Pakete: kein telnet, kein rsh"        "! dpkg -l telnet rsh-client 2>/dev/null | grep -q '^ii'"
pruefe "Integritaet: AIDE installiert"        "command -v aide"
echo "Ergebnis: $ok von $alle"
