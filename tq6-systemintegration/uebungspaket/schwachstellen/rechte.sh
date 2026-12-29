#!/usr/bin/env bash
# Wer darf zu viel? Listet Verwaltungsrechte eines Linux-Servers. Aendert nichts. Als root starten.
set -uo pipefail
echo "== Konten mit Nummer 0"; awk -F: '$3==0 {print "  " $1}' /etc/passwd
echo "== Mitglieder von sudo, wheel, docker"
getent group sudo wheel docker | awk -F: '$4 {print "  " $1 ": " $4}'
echo "== sudo ohne Kennwort oder fuer alles"
grep -rhE '^[^#]*(NOPASSWD|ALL *$)' /etc/sudoers /etc/sudoers.d 2>/dev/null | grep -v '^Defaults' | sed 's/^/  /'
echo "== sudo mit Programmen, aus denen man ausbrechen kann"
grep -rhE '^[^#]*/(vim?|less|more|find|awk|python[0-9.]*|bash|tar|nano|man|env)\b' /etc/sudoers.d 2>/dev/null | sed 's/^/  /'
echo "== Programme mit SUID, die nicht zu einem Paket gehoeren"
find / -xdev -type f -perm -4000 2>/dev/null | while read -r f; do
  p="${f#/usr}"; dpkg -S "$f" >/dev/null 2>&1 || dpkg -S "$p" >/dev/null 2>&1 || echo "  $f"
done
echo "== Konten, die sich seit 90 Tagen nicht angemeldet haben (mit Shell)"
command -v lastlog2 >/dev/null || command -v lastlog >/dev/null || echo "  (lastlog fehlt, Pruefung uebersprungen)"
command -v lastlog >/dev/null && lastlog -b 90 2>/dev/null | awk 'NR>1 {print "  " $1}' |
  while read -r k; do getent passwd "$k" | grep -qE '(bash|sh)$' && echo "  $k"; done
exit 0
