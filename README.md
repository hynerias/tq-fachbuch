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

## Teilqualifikation 4, Fachrichtung Anwendungsentwicklung

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq4-anwendungsentwicklung/TQ4_Uebungspaket.zip)**

| Datei oder Ordner | Inhalt | Kapitel |
| --- | --- | --- |
| `backbuch.sql`, `compose.yaml` | Übungsdatenbank der Bäckerei Hansen, auch mit Docker | ab 3 |
| `requirements.txt` | Python-Pakete für die Beispiele | ab 3 |
| `migrationen/` | Schemaänderungen für Flyway, Liquibase und Python | 8 |
| `import/`, `etl/`, `maskieren.sql` | Altdaten, Import mit Tests, Maskierung | 12 bis 17 |
| `funktionen.sql`, `viele_daten.sql` | Trigger und Funktionen, Daten für Messungen | 23, 24 |
| `loeschlauf.sql`, `orm/`, `transaktionen/` | Löschkonzept, SQLAlchemy, Wiederholung bei Konflikten | 26 bis 28 |
| `export/`, `logs/`, `fehler/` | Umsatzdatei, Protokoll auswerten, Fehler nachstellen | 29 bis 31 |

Die Dateien liegen auch [einzeln hier](tq4-anwendungsentwicklung/uebungspaket).

### Einspielen

Mit PostgreSQL 17:

```bash
createdb backbuch
psql -d backbuch -v ON_ERROR_STOP=1 -f backbuch.sql
```

Mit Docker schreiben Sie ein Kennwort in die Datei `db_kennwort.txt` und starten `docker compose up -d --wait`.

Die Prüfsumme des Downloads steht in [dieser Datei](tq4-anwendungsentwicklung/TQ4_Uebungspaket.zip.sha256).

## Teilqualifikation 5, Fachrichtung Systemintegration

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq5-systemintegration/TQ5_Uebungspaket.zip)**

| Datei oder Ordner | Inhalt | Kapitel |
| --- | --- | --- |
| `alt/` | das alte Nachtskript, absichtlich mit Fehlern | ab 1 |
| `attrappen/` | falsches `lp`, `mail`, `curl` und `date` zum gefahrlosen Testen | ab 3 |
| `daten/` | Fristen, Postfach, Zugriffsprotokoll, Inventar | 5 bis 18 |
| `bash/` | Vorlage für neue Skripte | 8 |
| `python/` | der neue Nachtlauf mit Tests und Pipeline | 10 bis 29 |
| `powershell/` | Plattenbericht, Konten anlegen, Attrappe für Active Directory | 12, 13, 24 |
| `api/`, `sql/` | Mandantenportal zum Üben, Datenbank der Kanzlei | 19, 20 |
| `kuehlwacht/` | Übungsprojekt Eisdiele Polarstern | 30 |
| `loesungen/` | Lösungen mit Tests | 17, 24, 30 |

Die Dateien liegen auch [einzeln hier](tq5-systemintegration/uebungspaket).

### Einrichten

Mit Python 3.11 oder neuer, im entpackten Ordner `TQ5_Uebungspaket`:

```bash
cd python
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
pytest
```

Alles Weitere steht in der `LIESMICH.txt` im Paket. Die Prüfsumme des Downloads steht in [dieser Datei](tq5-systemintegration/TQ5_Uebungspaket.zip.sha256).

## Teilqualifikation 5, Fachrichtung Anwendungsentwicklung

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq5-anwendungsentwicklung/TQ5_Uebungspaket.zip)**

| Datei oder Ordner | Inhalt |
| --- | --- |
| `kap01/` bis `kap32/` | Java-Beispiele, Tests und Stylesheets, nach Kapiteln geordnet |
| `pom.xml` | Liste der Bibliotheken für alle Kapitel |
| `logback.xml` | Einstellungen für das Protokoll |

Die Dateien liegen auch [einzeln hier](tq5-anwendungsentwicklung/uebungspaket).

### Starten

Mit JDK 25, im Ordner mit den entpackten Dateien:

```bash
java kap04/Bonmodell.java
```

Ab Kapitel 16 brauchen viele Beispiele Bibliotheken. Maven holt sie einmalig in den Ordner `lib`:

```bash
mvn dependency:copy-dependencies -DoutputDirectory=lib
```

Alles Weitere steht in der `LIESMICH.txt` im Paket. Die Prüfsumme des Downloads steht in [dieser Datei](tq5-anwendungsentwicklung/TQ5_Uebungspaket.zip.sha256).

## Teilqualifikation 6, Fachrichtung Systemintegration

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq6-systemintegration/TQ6_Uebungspaket.zip)**

| Datei oder Ordner | Inhalt | Kapitel |
| --- | --- | --- |
| `inventar/`, `wirtschaft/` | Bestand abgleichen, Zeiten und Kosten rechnen | 1 bis 4 |
| `ansible/` | Übungslabor mit fünf Containern, Playbooks, Härtung, Patchrunde | 6 bis 12, 22, 23 |
| `installation/`, `pakete/` | Antwortdateien, eigene Pakete und Paketquelle | 9, 10 |
| `container/` | Fahrplandienst als Stapel, Registry, Proxy mit TLS | 13 bis 17 |
| `monitoring/`, `logs/` | Prometheus, Grafana, Loki und ein erfundenes Protokoll | 18 bis 21 |
| `schwachstellen/`, `backup/`, `notfall/` | Funde ordnen, sichern, Notfall üben | 24 bis 27 |
| `service/`, `doku/` | Vorgänge auswerten, CMDB und Handbuch | 28, 29 |
| `uebungsprojekt/`, `loesungen/` | Übungsprojekt Bäckerei Knust mit Lösung | 30 |

Die Dateien liegen auch [einzeln hier](tq6-systemintegration/uebungspaket).

### Einrichten

Unter Linux mit Podman, im entpackten Ordner `TQ6_Uebungspaket`:

```bash
ansible/labor/start.sh
podman exec -it leit bash
ansible all -m ping
```

Alles Weitere steht in der `LIESMICH.txt` im Paket. Die Prüfsumme des Downloads steht in [dieser Datei](tq6-systemintegration/TQ6_Uebungspaket.zip.sha256).

## Teilqualifikation 6, Fachrichtung Anwendungsentwicklung

**[Übungspaket herunterladen (ZIP)](https://github.com/hynerias/tq-fachbuch/raw/main/tq6-anwendungsentwicklung/TQ6_Uebungspaket.zip)**

| Datei | Inhalt | Kapitel |
| --- | --- | --- |
| `kap01` bis `kap07` | Protokoll der alten Website, Lieferschein in Java, Gestaltungswerte, Architekturentscheidung, barrierefreies Formular, Löschlauf | 1 bis 7 |
| `kap08` bis `kap16` | HTML, CSS, Sass, Tailwind, JavaScript, TypeScript, React, Seiten auf Vorrat | 8 bis 16 |
| `kap17` bis `kap22` | Express, FastAPI, Zod, Pydantic, PostgreSQL, Prisma, MongoDB, REST, GraphQL, Server-Sent Events | 17 bis 22 |
| `kap23` bis `kap26` | Anmeldung, Rechte, Abwehr von Angriffen, Verschlüsselung | 23 bis 26 |
| `kap27` bis `kap30` | NGINX, Container, Pipeline, Umschalten unter Last | 27 bis 30 |
| `kap31` bis `kap37` | Tests, Ladezeit, Zwischenspeicher, Protokolle, alte Pakete, Dokumentation | 31 bis 37 |
| `kap38` | Übungsprojekt Repair-Café, mit absichtlich fehlerhaftem Entwurf | 38 |
| `compose.yaml` | Datenbanken zum Üben | 19, 20, 34 |
| `LIESMICH.txt` | Anleitung für alle Beispiele | alle |

Die Dateien liegen auch [einzeln hier](tq6-anwendungsentwicklung/uebungspaket).

### Einrichten

Sie brauchen Node.js ab Fassung 22.18. Für einzelne Kapitel kommen Python, Java oder Docker dazu.

```sh
npm ci
npm test
npm run seiten
```

Alles Weitere steht in der `LIESMICH.txt` im Paket. Die Prüfsumme des Downloads steht in [dieser Datei](tq6-anwendungsentwicklung/TQ6_Uebungspaket.zip.sha256).

## Bitte beachten

- Alle Personen, Firmen und Vorgänge sind erfunden. Die Telefonnummern beginnen nach der Vorwahl mit 0 und können deshalb niemandem gehören.
- Nutzen Sie die Dateien nur auf Übungssystemen, nie auf einem Server mit echten Daten.
- Lesen Sie jedes Skript, bevor Sie es starten.
