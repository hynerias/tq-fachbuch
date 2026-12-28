"""Kapitel 14: Eine Frist sicher eintragen. Kennwort kommt aus ~/.pgpass."""
import sys
import psycopg

mandant, art, faellig = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
with psycopg.connect("dbname=kanzlei") as verbindung:
    zeile = verbindung.execute(
        "INSERT INTO frist (mandant_id, fristart_id, faellig) "
        "VALUES (%s, %s, %s) RETURNING frist_id",
        (mandant, art, faellig),
    ).fetchone()
    print("Eingetragen als Frist", zeile[0])
