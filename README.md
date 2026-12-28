# Übungsdateien zu den Fachbüchern Fachinformatik

Hier finden Sie die Dateien zum Mitmachen. Sie brauchen kein GitHub-Konto.

## Teilqualifikation 4, Fachrichtung Systemintegration

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq4-systemintegration/TQ4_Uebungspaket.zip)**

| Datei oder Ordner | Inhalt | Kapitel |
| --- | --- | --- |
| `kanzlei.sql` | Übungsdatenbank der Steuerkanzlei Albers | ab 4 |
| `import/` | Altdaten als CSV und Skripte für den Import | 13 bis 15 |
| `sicherung/` | Skripte für Sicherung und Rücksicherung | 26 |

Sie möchten nur hineinschauen? Die Dateien liegen auch [einzeln hier](tq4-systemintegration/uebungspaket).

### Einspielen

Unter Debian 13 mit PostgreSQL 17:

```bash
createdb kanzlei
psql -d kanzlei -v ON_ERROR_STOP=1 -f kanzlei.sql
```

### Download prüfen

Die Prüfsumme steht in [TQ4_Uebungspaket.zip.sha256](tq4-systemintegration/TQ4_Uebungspaket.zip.sha256). So vergleichen Sie:

```bash
sha256sum TQ4_Uebungspaket.zip                 # Linux
Get-FileHash TQ4_Uebungspaket.zip              # Windows PowerShell
```

## Bitte beachten

- Alle Personen, Firmen und Vorgänge sind erfunden. Die Telefonnummern beginnen nach der Vorwahl mit 0 und können deshalb niemandem gehören.
- Nutzen Sie die Dateien nur auf Übungssystemen, nie auf einem Server mit echten Daten.
- Lesen Sie jedes Skript, bevor Sie es starten.
