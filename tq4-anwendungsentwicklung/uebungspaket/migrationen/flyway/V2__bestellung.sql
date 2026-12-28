CREATE TABLE bestellung (
  bestellung_id  integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  filiale_id     integer NOT NULL REFERENCES filiale,
  abholung       date NOT NULL
);
