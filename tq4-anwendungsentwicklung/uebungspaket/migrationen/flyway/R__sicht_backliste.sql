CREATE OR REPLACE VIEW v_backliste AS
SELECT abholung, filiale_id, count(*) AS bestellungen
FROM bestellung GROUP BY abholung, filiale_id;
