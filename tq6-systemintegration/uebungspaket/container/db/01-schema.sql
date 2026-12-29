CREATE TABLE linien (
  id     integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  schiff text NOT NULL,
  ziel   text NOT NULL UNIQUE,
  takt   integer NOT NULL CHECK (takt > 0)
);
INSERT INTO linien (schiff, ziel, takt) VALUES
  ('Hanne', 'Langeriff', 45), ('Frieda', 'Osterhörn', 90), ('Marlies', 'Süderplate', 120);
