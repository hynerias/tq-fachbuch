--liquibase formatted sql

--changeset nele:1-filiale
CREATE TABLE filiale (
  filiale_id  integer PRIMARY KEY,
  ort         text NOT NULL
);
--rollback DROP TABLE filiale;

--changeset nele:2-bestellung
CREATE TABLE bestellung (
  bestellung_id  integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  filiale_id     integer NOT NULL REFERENCES filiale,
  abholung       date NOT NULL
);
--rollback DROP TABLE bestellung;
