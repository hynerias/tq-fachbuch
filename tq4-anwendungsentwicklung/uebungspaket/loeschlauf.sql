-- Löschlauf aus Kapitel 26: Kunden ohne Bestellung in den letzten Monaten werden anonymisiert.
-- Aufruf: psql -v stichtag=2030-01-01 -f loeschlauf.sql   (wiederholbar)
\set ON_ERROR_STOP on
ALTER TABLE kunde ADD COLUMN IF NOT EXISTS anonymisiert_am date;
CREATE TABLE IF NOT EXISTS loeschprotokoll (
  am timestamptz NOT NULL DEFAULT now(), regel text NOT NULL, anzahl integer NOT NULL);
BEGIN;
CREATE TEMP TABLE faellig ON COMMIT DROP AS
SELECT k.kunde_id FROM kunde k
WHERE k.anonymisiert_am IS NULL
  AND k.angelegt_am < DATE :'stichtag' - INTERVAL '12 months'
  AND NOT EXISTS (SELECT 1 FROM bestellung b WHERE b.kunde_id = k.kunde_id
                  AND (b.status IN ('offen', 'gebacken')
                       OR b.abholung >= DATE :'stichtag' - INTERVAL '12 months'));
UPDATE bestellung SET bemerkung = NULL WHERE kunde_id IN (SELECT f.kunde_id FROM faellig f);
UPDATE kunde SET vorname = '', nachname = 'gelöscht', email = NULL, telefon = NULL,
       ort = '', newsletter = false, anonymisiert_am = DATE :'stichtag'
WHERE kunde_id IN (SELECT f.kunde_id FROM faellig f);
INSERT INTO loeschprotokoll (regel, anzahl)
SELECT '12 Monate ohne Bestellung', count(*) FROM faellig;
COMMIT;
