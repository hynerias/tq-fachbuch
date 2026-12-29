#!/usr/bin/env bash
# Zeigt, wie AIDE heimliche Aenderungen findet. Auf einem Uebungsserver als root starten.
set -uo pipefail
command -v aide >/dev/null || apt-get install -y -qq --no-install-recommends aide aide-common
cat > /root/aide.conf <<'K'
database_in=file:/root/aide.db
database_out=file:/root/aide.db.new
gzip_dbout=no
R=p+i+u+g+s+sha256
/etc R
/usr/bin R
K
aide --init -c /root/aide.conf >/dev/null; cp /root/aide.db.new /root/aide.db
echo "Grundzustand erfasst. Jetzt aendert jemand heimlich drei Dinge ..."
echo "gast ALL=(ALL) NOPASSWD: ALL" > /etc/sudoers.d/gast
touch /etc/hosts.allow; chmod 777 /etc/hosts.allow
echo "# x" >> /usr/bin/ldd
aide --check -c /root/aide.conf
echo "Exit-Code $? (0 waere: keine Aenderung)"
