# Wiederanlauf: Datenbankserver db01

Ziel: RTO 4 Stunden, RPO 15 Minuten · Reihenfolge laut `bia.py`: nach Netz, DNS und Hypervisor

| Schritt | Handlung | Prüfung | Zeit |
|---|---|---|---|
| 1 | Neue VM über PXE installieren (Kapitel 9) | SSH-Anmeldung geht | 20 min |
| 2 | Rolle `basis` und Datenbank mit Ansible | zweiter Lauf ohne Änderung | 5 min |
| 3 | Letzte Vollsicherung und WAL zurückholen (Kapitel 27) | `pg_is_in_recovery()` ist `f` | 15 min |
| 4 | Zahl der Buchungen mit dem letzten Tagesbericht vergleichen | Abweichung erklärt | 5 min |
| 5 | Dienste freigeben, Fachabteilung anrufen | Testbuchung erfolgreich | 5 min |

Entscheidung über den Zeitpunkt der Wiederherstellung: Geschäftsführung, nicht die Technik.
Kennwörter: versiegelter Umschlag im Tresor, Kopie bei Nordkai IT.
