-- Verkleinerte Datenbank "kanzlei" zum Üben (PostgreSQL)
DROP TABLE IF EXISTS protokoll, frist, mandant, mitarbeiter;
CREATE TABLE mitarbeiter (
    mitarbeiter_id integer PRIMARY KEY,
    name           text NOT NULL,
    kuerzel        char(3) NOT NULL UNIQUE
);
CREATE TABLE mandant (
    mandant_id     integer PRIMARY KEY,
    name           text NOT NULL
);
CREATE TABLE frist (
    frist_id       integer PRIMARY KEY,
    mandant_id     integer NOT NULL REFERENCES mandant,
    mitarbeiter_id integer NOT NULL REFERENCES mitarbeiter,
    bezeichnung    text NOT NULL,
    faellig        date NOT NULL,
    erledigt_am    date
);
CREATE TABLE protokoll (
    protokoll_id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    zeit           timestamptz NOT NULL DEFAULT now(),
    frist_id       integer NOT NULL REFERENCES frist,
    aktion         text NOT NULL
);
INSERT INTO mitarbeiter VALUES
 (1,'Albers','ALB'),(2,'Lorenz','LOR'),(3,'Behrens','BEH'),(4,'Demir','DEM'),(5,'Thomsen','THO');
INSERT INTO mandant VALUES
 (10416,'Hansa Druck GmbH'),(10417,'Bäckerei Hansen'),(10418,'Praxis Ihde'),
 (10419,'Tischlerei Voss'),(10420,'Café Elbblick'),(10421,'Blumen Krüger'),
 (10422,'Autohaus Meinke'),(10426,'Elektro Sander'),(10427,'Buchhandlung Quast'),
 (10431,'Pub O''Malley');
INSERT INTO frist VALUES
 (501,10417,2,'Umsatzsteuer-Voranmeldung','2028-12-11',NULL),
 (502,10416,1,'Einspruch Körperschaftsteuer','2028-12-14',NULL),
 (503,10431,3,'Unterlagen anfordern','2028-12-15',NULL),
 (504,10420,2,'Lohnsteuer-Anmeldung','2028-12-11','2028-12-07'),
 (505,10427,1,'Stellungnahme','2028-12-20',NULL),
 (506,10419,3,'Jahresabschluss Entwurf','2029-01-15',NULL);
-- Der Nachtlauf darf lesen, sonst nichts
DO $$ BEGIN CREATE ROLE nachtlauf LOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
GRANT SELECT ON mitarbeiter, mandant, frist TO nachtlauf;
-- Die Anwendung darf Fristen erledigen und protokollieren
DO $$ BEGIN CREATE ROLE portal LOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
GRANT SELECT ON mitarbeiter, mandant TO portal;
GRANT SELECT, UPDATE ON frist TO portal;
GRANT SELECT, INSERT ON protokoll TO portal;
