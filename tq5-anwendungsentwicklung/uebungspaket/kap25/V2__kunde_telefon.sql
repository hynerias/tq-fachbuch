ALTER TABLE kunde ADD COLUMN telefon VARCHAR(30);
UPDATE kunde SET telefon = 'unbekannt';
ALTER TABLE kunde ALTER COLUMN telefon SET NOT NULL;
