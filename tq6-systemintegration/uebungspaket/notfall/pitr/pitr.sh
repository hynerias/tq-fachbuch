#!/usr/bin/env bash
# Point-in-Time-Recovery mit PostgreSQL: Datenbank auf die Minute vor dem Unglueck zurueckstellen.
set -Eeuo pipefail
bild=docker.io/library/postgres:17-alpine
q() { podman exec "$1" psql -U postgres -Atc "$2"; }
warte() { for _ in $(seq 60); do podman exec "$1" pg_isready -q -U postgres && q "$1" "select 1" >/dev/null 2>&1 && return; sleep 0.5; done; return 1; }
aufraeumen() { podman rm -f -t 0 pitr-alt pitr-neu >/dev/null 2>&1 || true; podman volume rm -f pitr-wal pitr-basis >/dev/null 2>&1 || true; }
[ "${1:-}" = weg ] && { aufraeumen; exit; }
aufraeumen
podman volume create pitr-wal >/dev/null; podman volume create pitr-basis >/dev/null

echo "1. Datenbank starten, jede Aenderung wird archiviert"
podman run -d --name pitr-alt -e POSTGRES_HOST_AUTH_METHOD=trust -v pitr-wal:/wal -v pitr-basis:/basis "$bild" \
  -c archive_mode=on -c archive_command='test ! -f /wal/%f && cp %p /wal/%f' -c wal_level=replica >/dev/null
podman exec -u root pitr-alt chown postgres:postgres /wal /basis
warte pitr-alt; sleep 2; warte pitr-alt
q pitr-alt "create table buchung(nr int, name text, zeit timestamptz default now())" >/dev/null
q pitr-alt "insert into buchung select g, 'Gast ' || g from generate_series(1,1000) g" >/dev/null
echo "2. Vollsicherung"
podman exec -u postgres pitr-alt pg_basebackup -U postgres -D /basis -c fast
echo "3. Der Betrieb geht weiter: 250 neue Buchungen nach der Sicherung"
q pitr-alt "insert into buchung select g, 'Gast ' || g from generate_series(1001,1250) g" >/dev/null
sleep 1; gut=$(q pitr-alt "select now()"); sleep 1
echo "   Letzter guter Zeitpunkt: $gut"
echo "4. Das Unglueck: DELETE ohne WHERE"
q pitr-alt "delete from buchung"
q pitr-alt "select pg_switch_wal()" >/dev/null; sleep 2
echo "   Buchungen jetzt: $(q pitr-alt 'select count(*) from buchung')"
beginn=$(date +%s%N)
echo "5. Neue Instanz aus Vollsicherung und Archiv"
podman run --rm -u postgres -v pitr-basis:/basis "$bild" sh -c "chmod 700 /basis; touch /basis/recovery.signal
cat >> /basis/postgresql.auto.conf <<K
restore_command = 'cp /wal/%f %p'
recovery_target_time = '$gut'
recovery_target_action = 'promote'
archive_mode = off
K"
podman run -d --name pitr-neu -v pitr-wal:/wal:ro -v pitr-basis:/var/lib/postgresql/data "$bild" >/dev/null
warte pitr-neu
until [ "$(q pitr-neu 'select pg_is_in_recovery()')" = f ]; do sleep 0.3; done
echo "   Buchungen wieder da: $(q pitr-neu 'select count(*) from buchung')"
echo "   Dauer: $(( ($(date +%s%N) - beginn) / 1000000000 )) Sekunden"
podman logs pitr-neu 2>&1 | grep -E "recovery stopping|last completed" | sed 's/^.*LOG: */   /'
