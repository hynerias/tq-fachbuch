CREATE TABLE kunde (nr BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                    name VARCHAR(80) NOT NULL);
INSERT INTO kunde (name) VALUES ('Kurz'), ('O''Brien');
