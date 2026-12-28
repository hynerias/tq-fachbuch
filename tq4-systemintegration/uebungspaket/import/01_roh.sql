-- Kapitel 13: Dateien unverändert in Rohtabellen laden (aus diesem Ordner starten)
CREATE SCHEMA IF NOT EXISTS import;
DROP TABLE IF EXISTS import.mandant_roh, import.frist_roh;
CREATE TABLE import.mandant_roh (
  zeile integer GENERATED ALWAYS AS IDENTITY,
  client_no text, client_name text, city text, phone text, since text, active text
);
CREATE TABLE import.frist_roh (
  zeile integer GENERATED ALWAYS AS IDENTITY,
  client_no text, type text, due_date text, done_date text, handler text
);
\copy import.mandant_roh (client_no, client_name, city, phone, since, active) FROM 'clients.csv' WITH (FORMAT csv, HEADER match, DELIMITER ';', ENCODING 'LATIN1')
\copy import.frist_roh (client_no, type, due_date, done_date, handler) FROM 'deadlines.csv' WITH (FORMAT csv, HEADER match, DELIMITER ';', ENCODING 'LATIN1')
