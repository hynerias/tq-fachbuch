-- Kapitel 14: Rohdaten bereinigen und in die Fachtabellen übernehmen
BEGIN;
-- Datum lesen: TT.MM.JJJJ oder MM/TT/JJJJ, sonst NULL
CREATE OR REPLACE FUNCTION import.datum(t text) RETURNS date
LANGUAGE plpgsql IMMUTABLE AS $$
BEGIN
  IF t ~ '^\d\d\.\d\d\.\d{4}$' THEN
    RETURN make_date(substr(t,7,4)::int, substr(t,4,2)::int, substr(t,1,2)::int);
  ELSIF t ~ '^\d\d/\d\d/\d{4}$' THEN
    RETURN make_date(substr(t,7,4)::int, substr(t,1,2)::int, substr(t,4,2)::int);
  END IF;
  RETURN NULL;
EXCEPTION WHEN datetime_field_overflow THEN RETURN NULL;
END $$;
-- Namen vereinheitlichen, nur zum Vergleichen
CREATE OR REPLACE FUNCTION import.vergleich(t text) RETURNS text
LANGUAGE sql IMMUTABLE AS $$ SELECT lower(regexp_replace(btrim(t), '\s+', ' ', 'g')) $$;
-- Zuordnung alte Nummer zu Mandant: schon vorhanden, Dublette oder neu (20000 + alte Nummer)
DROP TABLE IF EXISTS import.zuordnung, import.abgelehnt;
CREATE TABLE import.zuordnung AS
SELECT r.client_no::int AS alt,
       coalesce(m.mandant_id,
                20000 + min(r.client_no::int) OVER (PARTITION BY import.vergleich(r.client_name), r.city)
               ) AS mandant_id,
       m.mandant_id IS NOT NULL AS war_schon_da
FROM import.mandant_roh r
LEFT JOIN mandant m ON import.vergleich(m.name) = import.vergleich(r.client_name) AND m.ort = r.city;
INSERT INTO mandant (mandant_id, name, ort, standort_id, seit, telefon, aktiv)
SELECT z.mandant_id, regexp_replace(btrim(r.client_name), '\s+', ' ', 'g'), r.city, 2,
       import.datum(r.since), nullif(btrim(r.phone), ''), r.active = 'Y'
FROM import.mandant_roh r JOIN import.zuordnung z ON z.alt = r.client_no::int
WHERE z.mandant_id = 20000 + z.alt;
-- Ablehnungen mit Zeile und Grund
CREATE TABLE import.abgelehnt AS
SELECT f.zeile + 1 AS dateizeile, f.client_no, f.due_date,
       CASE WHEN z.alt IS NULL THEN 'Mandant unbekannt' ELSE 'Datum ungültig' END AS grund
FROM import.frist_roh f LEFT JOIN import.zuordnung z ON z.alt = f.client_no::int
WHERE z.alt IS NULL OR import.datum(f.due_date) IS NULL;
INSERT INTO frist (mandant_id, fristart_id, faellig, erledigt_am)
SELECT z.mandant_id,
       CASE f.type WHEN 'OBJECTION' THEN 1 WHEN 'VAT' THEN 2 WHEN 'PAYROLL' THEN 3
                   WHEN 'RETURN' THEN 4 WHEN 'ANNUAL' THEN 5 END,
       import.datum(f.due_date), import.datum(f.done_date)
FROM import.frist_roh f JOIN import.zuordnung z ON z.alt = f.client_no::int
WHERE import.datum(f.due_date) IS NOT NULL;
COMMIT;
