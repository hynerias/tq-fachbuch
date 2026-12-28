-- Uebungsdatenbank zum TQ4-Fachbuch: Auszug aus der Datenbank der Steuerkanzlei Albers.
-- Alle Personen und Firmen sind erfunden. Stichtag aller Beispiele: 15.11.2027.
-- Einspielen: createdb kanzlei && psql -d kanzlei -v ON_ERROR_STOP=1 -f kanzlei.sql
BEGIN;
CREATE TABLE standort (
  standort_id  integer PRIMARY KEY,
  kuerzel      char(2) NOT NULL UNIQUE,
  ort          text    NOT NULL
);
CREATE TABLE mitarbeiter (
  mitarbeiter_id  integer PRIMARY KEY,
  nachname        text    NOT NULL,
  kuerzel         text    NOT NULL UNIQUE,
  standort_id     integer NOT NULL REFERENCES standort,
  leitung_id      integer REFERENCES mitarbeiter
);
CREATE TABLE mandant (
  mandant_id   integer PRIMARY KEY,
  name         text    NOT NULL,
  ort          text    NOT NULL,
  standort_id  integer NOT NULL REFERENCES standort,
  betreuer_id  integer REFERENCES mitarbeiter,
  seit         date    NOT NULL,
  telefon      text,
  aktiv        boolean NOT NULL DEFAULT true
);
CREATE TABLE fristart (
  fristart_id  integer PRIMARY KEY,
  bezeichnung  text    NOT NULL UNIQUE
);
CREATE TABLE frist (
  frist_id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  mandant_id   integer NOT NULL REFERENCES mandant,
  fristart_id  integer NOT NULL REFERENCES fristart,
  faellig      date    NOT NULL,
  erledigt_am  date,
  bearbeiter_id integer REFERENCES mitarbeiter
);
CREATE TABLE geraet (
  geraet_id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  inventarnr   text    NOT NULL UNIQUE,
  art          text    NOT NULL,
  modell       text    NOT NULL,
  standort_id  integer NOT NULL REFERENCES standort,
  mitarbeiter_id integer REFERENCES mitarbeiter,
  gekauft      date    NOT NULL,
  preis        numeric(8,2) NOT NULL CHECK (preis >= 0)
);
INSERT INTO standort VALUES (1,'HH','Hamburg'),(2,'LG','Lüneburg');
INSERT INTO mitarbeiter VALUES (1,'Albers','ALB',1,NULL),(2,'Kurz','KUR',1,1),(3,'Lorenz','LOR',1,1),(4,'Behrens','BEH',1,3),(5,'Demir','DEM',2,1),(6,'Thomsen','THO',2,5);
INSERT INTO mandant VALUES
(10416,'Hansa Druck GmbH','Stade',1,3,'2009-04-01','04141 055010',true),
(10417,'Bäckerei Hansen','Buxtehude',1,3,'1998-01-15','04161 055022',true),
(10418,'Praxis Ihde','Lüneburg',2,5,'2014-07-01','04131 055031',true),
(10419,'Tischlerei Voss','Buxtehude',1,3,'2011-02-01',NULL,true),
(10420,'Café Elbblick','Hamburg',1,4,'2019-05-15','040 0550144',true),
(10421,'Blumen Krüger','Hamburg',1,4,'2003-09-01','040 0550152',true),
(10422,'Autohaus Meinke','Winsen',2,5,'2016-01-01','04171 055063',true),
(10423,'Yogastudio Lindner','Lüneburg',2,6,'2021-03-01',NULL,true),
(10424,'Fahrrad Paulsen','Hamburg',1,3,'2017-08-15','040 0550181',true),
(10425,'Imkerei Behn','Bleckede',2,6,'2022-10-01','05852 055090',true),
(10426,'Elektro Sander','Stade',1,NULL,'2006-06-01','04141 055107',false),
(10427,'Buchhandlung Quast','Lüneburg',2,5,'2027-11-01','04131 055114',true);
INSERT INTO fristart VALUES (1,'Einspruch'),(2,'Umsatzsteuer-Voranmeldung'),(3,'Lohnsteuer-Anmeldung'),(4,'Steuererklärung'),(5,'Jahresabschluss');
INSERT INTO frist (mandant_id,fristart_id,faellig,erledigt_am,bearbeiter_id) VALUES
(10417,1,'2027-10-20','2027-10-20',2),
(10416,2,'2027-11-10','2027-11-08',3),
(10417,2,'2027-11-10','2027-11-09',3),
(10420,2,'2027-11-10','2027-11-12',4),
(10420,3,'2027-11-10','2027-11-10',4),
(10422,2,'2027-11-10','2027-11-10',5),
(10422,3,'2027-11-10',NULL,5),
(10416,1,'2027-11-15',NULL,3),
(10424,1,'2027-11-17',NULL,3),
(10421,4,'2027-11-22',NULL,4),
(10423,1,'2027-11-26',NULL,6),
(10418,4,'2027-11-30',NULL,5),
(10419,5,'2027-11-30',NULL,NULL),
(10416,2,'2027-12-10',NULL,3),
(10417,2,'2027-12-10',NULL,3),
(10420,2,'2027-12-10',NULL,4),
(10420,3,'2027-12-10',NULL,4),
(10422,2,'2027-12-10',NULL,5),
(10422,3,'2027-12-10',NULL,5),
(10425,5,'2027-12-31',NULL,6);
INSERT INTO geraet (inventarnr,art,modell,standort_id,mitarbeiter_id,gekauft,preis) VALUES
('HH-PC-0001','PC','Nordline M2',1,1,'2025-03-10',899.00),
('HH-PC-0002','PC','Nordline M2',1,2,'2025-03-10',899.00),
('HH-PC-0003','PC','Nordline M1',1,3,'2022-05-02',749.00),
('HH-PC-0004','PC','Nordline M2',1,4,'2025-03-10',899.00),
('HH-NB-0001','Notebook','Deichbook 14',1,1,'2026-09-01',1249.00),
('HH-DR-0001','Drucker','Printa 400',1,NULL,'2021-11-15',420.00),
('LG-PC-0001','PC','Nordline M1',2,5,'2022-05-02',749.00),
('LG-PC-0002','PC','Nordline M2',2,6,'2027-02-15',949.00),
('LG-NB-0001','Notebook','Deichbook 14',2,5,'2027-02-15',1299.00),
('LG-DR-0001','Drucker','Printa 400',2,NULL,'2019-06-01',399.00);
COMMIT;
