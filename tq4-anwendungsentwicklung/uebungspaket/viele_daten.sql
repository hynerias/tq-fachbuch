-- Viele erfundene Daten für Kapitel 24: 20.000 Kunden, 300.000 alte Bestellungen aus den Jahren 2002 bis 2028.
-- Nur in einer eigenen Übungsdatenbank einspielen, nach backbuch.sql. Dauer: unter einer Minute.
SELECT setseed(0.42);
INSERT INTO kunde (kunde_id, vorname, nachname, email, telefon, ort, newsletter, angelegt_am)
SELECT 10000 + i, 'Vorname' || i, (ARRAY['Meyer','Schulz','Behrens','Kohl','Peters','Lange','Witt','Brandt'])[1 + i % 8] || i,
       'kunde' || i || '@example.org', '04161 0' || (60000 + i),
       (ARRAY['Buxtehude','Stade','Jork','Buxtehude'])[1 + i % 4], i % 5 = 0, '2002-01-01 00:00+01'
FROM generate_series(1, 20000) AS i;
INSERT INTO bestellung (bestellung_id, kunde_id, filiale_id, bestellt_am, abholung, status)
SELECT 100000 + i, 10001 + floor(random() * 20000)::int, 1 + i % 3,
       TIMESTAMPTZ '2002-01-02 08:00+01' + i * INTERVAL '47 minutes',
       DATE '2002-01-04' + (i * 47 / 1440), CASE WHEN i % 40 = 0 THEN 'storniert' ELSE 'abgeholt' END
FROM generate_series(1, 300000) AS i;
INSERT INTO bestellposition (bestellung_id, position, produkt_id, menge, einzelpreis)
SELECT 100000 + i, 1, (ARRAY[10,20,30,40,41,50])[1 + i % 6], 1 + i % 9, 4.20 FROM generate_series(1, 300000) AS i;
ANALYZE;
