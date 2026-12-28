"""Kleinste brauchbare Migration: führt fehlende V*.sql der Reihe nach aus."""
import hashlib, os, pathlib, re, sys, psycopg

ordner = pathlib.Path(sys.argv[1])
dateien = sorted(ordner.glob("V*.sql"), key=lambda d: int(re.match(r"V(\d+)__", d.name)[1]))

with psycopg.connect(os.environ["BACKBUCH_DSN"], autocommit=True) as db:
    db.execute("CREATE TABLE IF NOT EXISTS migration (datei text PRIMARY KEY,"
               " pruefsumme text NOT NULL, am timestamptz NOT NULL DEFAULT now())")
    fertig = dict(db.execute("SELECT datei, pruefsumme FROM migration").fetchall())
    for d in dateien:
        summe = hashlib.sha256(d.read_bytes()).hexdigest()
        if d.name in fertig:
            if fertig[d.name] != summe:
                sys.exit(f"{d.name} wurde nachträglich geändert")
            continue
        with db.transaction():
            db.execute(d.read_text(encoding="utf-8"))
            db.execute("INSERT INTO migration (datei, pruefsumme) VALUES (%s, %s)",
                       (d.name, summe))
        print("ausgeführt:", d.name)
