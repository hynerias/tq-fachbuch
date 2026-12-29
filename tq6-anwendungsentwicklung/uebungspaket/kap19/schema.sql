-- Kapitel 19: Tabellen für Torten, Bestand und Bestellungen
DROP TABLE IF EXISTS position, bestellung, bestand, torte;

CREATE TABLE torte (
  id    text PRIMARY KEY,
  name  text NOT NULL,
  cent  int  NOT NULL CHECK (cent > 0)
);
CREATE TABLE bestand (
  torte_id text REFERENCES torte (id),
  tag      date,
  frei     int NOT NULL CHECK (frei >= 0),
  PRIMARY KEY (torte_id, tag)
);
CREATE TABLE bestellung (
  id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name     text NOT NULL,
  abholtag date NOT NULL
);
CREATE TABLE position (
  bestellung_id bigint REFERENCES bestellung (id) ON DELETE CASCADE,
  torte_id      text REFERENCES torte (id),
  stueck        int NOT NULL CHECK (stueck BETWEEN 1 AND 20),
  cent          int NOT NULL,
  PRIMARY KEY (bestellung_id, torte_id)
);

INSERT INTO torte VALUES
  ('kirsch', 'Schwarzwälder Kirsch', 3490),
  ('kaese', 'Käsesahne', 2990),
  ('butter', 'Butterkuchen', 2100);
