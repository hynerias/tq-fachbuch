-- Nacharbeit zum Probeimport vom 02.10.2028. Geklärt mit Herrn Wiechers und Frau Hansen am 05.10.
-- Mehrfaches Ausführen ist erlaubt und ändert nichts mehr.
\set ON_ERROR_STOP on
BEGIN;
CREATE TABLE IF NOT EXISTS reparatur (
  am timestamptz NOT NULL DEFAULT now(), wer text NOT NULL DEFAULT session_user,
  was text NOT NULL, grund text NOT NULL, vorher jsonb
);
-- 1. Zeile 4: Käthe Müller, richtiges Datum laut Karteikarte: 01.03.2001
WITH neu AS (
  INSERT INTO kunde (alt_nr, vorname, nachname, telefon, ort, angelegt_am)
  VALUES ('0023', 'Käthe', 'Müller', '04161 055211', 'Buxtehude', '2001-03-01')
  ON CONFLICT (alt_nr) DO NOTHING RETURNING kunde_id)
INSERT INTO reparatur (was, grund)
SELECT 'kunde ' || kunde_id || ' angelegt', 'Datum 29.02.2001 ungültig, geklärt' FROM neu;
-- 2. Friedrich Alt gibt es zweimal: 1012 behalten, Nummer aus der Kasse übernehmen
WITH doppelt AS (
  DELETE FROM kunde WHERE alt_nr = '0043' AND kunde_id <> 1012 RETURNING *)
INSERT INTO reparatur (was, grund, vorher)
SELECT 'kunde ' || kunde_id || ' gelöscht', 'Dublette von 1012', to_jsonb(doppelt) FROM doppelt;
UPDATE kunde SET alt_nr = '0043' WHERE kunde_id = 1012 AND alt_nr IS DISTINCT FROM '0043';
COMMIT;
