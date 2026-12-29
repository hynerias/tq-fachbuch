# Ziel liefert keine Messwerte

Alarm: `ZielAntwortetNicht` · Zuständig: Team, werktags · Zuletzt geübt: (Datum eintragen)

1. Server erreichbar? `ping`, danach SSH.
2. Läuft der Exporter? `systemctl status prometheus-node-exporter`
3. Firewall: Darf die Überwachung an Port 9100?
4. Hat sich der Name oder die Adresse geändert? Inventar prüfen.
5. Server absichtlich abgebaut? Dann Ziel entfernen und CMDB nachtragen.
