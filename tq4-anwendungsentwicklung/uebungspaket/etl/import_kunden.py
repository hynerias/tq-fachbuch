"""Übernimmt Kunden aus dem Export der Kasse TORTE99 in das Backbuch."""
import csv, hashlib, os, pathlib, re, sys
from dataclasses import dataclass
from datetime import datetime
from zoneinfo import ZoneInfo
import psycopg

BERLIN = ZoneInfo("Europe/Berlin")
SPALTEN = ["cust_no", "lname", "fname", "phone", "mail", "city", "crt_dt"]


@dataclass(frozen=True)
class Kunde:
    alt_nr: str
    vorname: str
    nachname: str
    email: str | None
    telefon: str | None
    ort: str
    angelegt_am: datetime


# ---------- Extract ----------
def lesen(pfad):
    """Liefert (Zeilennummer, Felder) und prüft Kopf und Endezeile."""
    with open(pfad, encoding="cp1252", newline="") as datei:
        zeilen = list(csv.reader(datei, delimiter=";"))
    if zeilen[0] != SPALTEN:
        raise ValueError(f"unerwarteter Kopf: {zeilen[0]}")
    if zeilen[-1] != ["ENDE", str(len(zeilen) - 2)]:
        raise ValueError(f"Datei unvollständig, letzte Zeile: {zeilen[-1]}")
    return list(enumerate(zeilen[1:-1], start=2))


# ---------- Transform ----------
def telefon_saeubern(text):
    ziffern = re.findall(r"\d+", text)
    return f"{ziffern[0]} {''.join(ziffern[1:])}" if len(ziffern) > 1 else None


def umwandeln(felder):
    """Liefert Kunde und Hinweis. ValueError nennt den Grund einer Ablehnung."""
    if len(felder) != len(SPALTEN):
        raise ValueError(f"{len(felder)} statt {len(SPALTEN)} Felder")
    r = {name: wert.strip() for name, wert in zip(SPALTEN, felder)}
    for pflicht in ("cust_no", "lname", "fname", "city"):
        if not r[pflicht]:
            raise ValueError(f"Pflichtfeld {pflicht} ist leer")
    try:
        tag = datetime.strptime(r["crt_dt"], "%d.%m.%Y")
    except ValueError:
        raise ValueError(f"kein gültiges Datum: {r['crt_dt']}") from None
    mail, hinweis = r["mail"].lower() or None, None
    if mail and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", mail):
        mail, hinweis = None, f"E-Mail unlesbar, leer übernommen: {r['mail']}"
    return Kunde(r["cust_no"], r["fname"], r["lname"], mail, telefon_saeubern(r["phone"]),
                 r["city"], tag.replace(tzinfo=BERLIN)), hinweis


# ---------- Load ----------
def laden(db, kunden):
    db.execute("CREATE TEMP TABLE neu (alt_nr char(4), vorname text, nachname text,"
               " email text, telefon text, ort text, angelegt_am timestamptz) ON COMMIT DROP")
    with db.cursor().copy("COPY neu FROM STDIN") as strom:
        for k in kunden:
            strom.write_row((k.alt_nr, k.vorname, k.nachname, k.email, k.telefon, k.ort,
                             k.angelegt_am))
    # Schon bekannte Kunden bekommen nur die alte Nummer dazu.
    db.execute("UPDATE kunde k SET alt_nr = n.alt_nr FROM neu n"
               " WHERE k.email = n.email AND k.alt_nr IS NULL")
    db.execute("INSERT INTO kunde (alt_nr, vorname, nachname, email, telefon, ort, angelegt_am)"
               " SELECT * FROM neu ON CONFLICT (alt_nr) DO NOTHING")


def main(pfad):
    kunden, meldungen = {}, []
    zeilen = lesen(pfad)
    for nr, felder in zeilen:
        try:
            k, hinweis = umwandeln(felder)
            if k.alt_nr in kunden:
                raise ValueError(f"Nummer {k.alt_nr} kommt doppelt vor")
            kunden[k.alt_nr] = k
            if hinweis:
                meldungen.append((nr, "Hinweis", hinweis, ";".join(felder)))
        except ValueError as e:
            meldungen.append((nr, "Fehler", str(e), ";".join(felder)))
    summe = hashlib.sha256(pathlib.Path(pfad).read_bytes()).hexdigest()
    with psycopg.connect(os.environ["BACKBUCH_DSN"]) as db:      # eine Transaktion für alles
        laden(db, kunden.values())
        lauf, = db.execute(
            "INSERT INTO import_lauf (datei, pruefsumme, gelesen, geladen, abgewiesen)"
            " VALUES (%s, %s, %s, %s, %s) RETURNING lauf_id",
            (pathlib.Path(pfad).name, summe, len(zeilen), len(kunden),
             len(zeilen) - len(kunden))).fetchone()
        db.cursor().executemany("INSERT INTO import_meldung VALUES (%s, %s, %s, %s, %s)",
                                [(lauf, *m) for m in meldungen])
    print(f"Lauf {lauf}: {len(zeilen)} gelesen, {len(kunden)} geladen, "
          f"{len(zeilen) - len(kunden)} abgewiesen")
    for nr, art, text, _ in meldungen:
        print(f"  Zeile {nr}, {art}: {text}")
    return 0 if len(kunden) == len(zeilen) else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
