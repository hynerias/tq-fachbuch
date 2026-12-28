-- Maskiert die Kundendaten einer KOPIE des Backbuchs. Bricht ab, wenn die Datenbank nicht "maske" heißt.
-- Aufruf: psql -d backbuch_maske -v ON_ERROR_STOP=1 -v salz="$(openssl rand -hex 32)" -f maskieren.sql
\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
  IF current_database() NOT LIKE '%maske%' THEN
    RAISE EXCEPTION 'Abbruch: % ist keine Maskierungskopie', current_database();
  END IF;
END $$;
UPDATE kunde SET
  vorname     = 'Vorname',
  nachname    = 'Kunde ' || left(encode(sha256(
                  convert_to(:'salz' || kunde_id, 'UTF8')), 'hex'), 8),
  email       = CASE WHEN email   IS NOT NULL THEN 'kunde' || kunde_id || '@example.org' END,
  telefon     = CASE WHEN telefon IS NOT NULL
                  THEN '040 055' || lpad((kunde_id % 10000)::text, 4, '0') END,
  angelegt_am = date_trunc('month', angelegt_am);
UPDATE bestellung SET bemerkung = NULL WHERE bemerkung IS NOT NULL;
COMMIT;
