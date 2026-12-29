# Fahrplan nicht erreichbar

Alarm: `FahrplanVonAussenWeg` oder `FahrplanVieleFehler` · Zuständig: Bereitschaft · Zuletzt geübt: (Datum eintragen)

## 1. Bestätigen (2 Minuten)
- Mit dem Handy ohne WLAN die Buchungsseite öffnen.
- `curl -si http://localhost:8080/ | head -1` auf dem Containerserver

## 2. Eingrenzen
| Antwort | Bedeutung | Weiter mit |
|---|---|---|
| keine | Proxy oder Netz | 3a |
| 502 | Proxy findet den Dienst nicht | 3b |
| 503 | Dienst findet die Datenbank nicht | 3c |

## 3. Handeln
a) `podman ps -a --filter name=proxy`, dann `podman restart fahrplan_proxy_1`
b) `podman logs --tail 20 fahrplan_fahrplan_1`, dann `podman restart fahrplan_fahrplan_1`
c) `podman logs --tail 20 fahrplan_db_1`, dann `podman start fahrplan_db_1`

## 4. Prüfen
Fahrplan zeigt „Langeriff“. Der Alarm meldet sich nach etwa einer Minute ab.

## 5. Weitergeben
Nach 15 Minuten ohne Erfolg: zweite Person anrufen (Liste im Notfallhandbuch).
