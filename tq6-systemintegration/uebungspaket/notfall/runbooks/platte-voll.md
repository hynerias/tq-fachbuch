# Platte bald voll

Alarm: `PlatteBaldVoll` · Zuständig: Team, werktags · Zuletzt geübt: (Datum eintragen)

1. Größte Ordner finden: `du -xh / --max-depth=2 2>/dev/null | sort -h | tail -15`
2. Gelöschte, aber offene Dateien: `lsof +L1`
3. Journal begrenzen: `journalctl --vacuum-size=500M`
4. Alte Images entfernen: `podman image prune` (vorher lesen, was gelöscht wird)
5. Inodes prüfen: `df -i`

Nicht tun: Datenbankdateien oder WAL-Dateien von Hand löschen.
Danach: Ursache ins Ticket, logrotate oder Aufbewahrung anpassen.
