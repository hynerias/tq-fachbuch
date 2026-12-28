"""Kühlwacht: bewertet den jüngsten Messwert jeder Truhe."""
import csv
import sys
from datetime import datetime, timedelta

GRENZE = -18.0
SENSOR_VON, SENSOR_BIS = -40.0, 40.0
HOECHSTALTER = timedelta(minutes=30)
TRUHEN = ("T1", "T2", "T3", "T4")


def bewerte(temperatur: float) -> str:
    """Liefert ok, zu warm oder Sensor defekt."""
    if not SENSOR_VON <= temperatur <= SENSOR_BIS:
        return "Sensor defekt"
    return "zu warm" if temperatur > GRENZE else "ok"


def lade(pfad) -> dict:
    """Jüngster Messwert je Truhe: {truhe: (zeit, temperatur)}."""
    stand = {}
    with open(pfad, encoding="utf-8", newline="") as datei:
        for nr, zeile in enumerate(csv.DictReader(datei, delimiter=";"), start=2):
            try:
                wert = (datetime.fromisoformat(zeile["zeit"]), float(zeile["temperatur"]))
            except (KeyError, TypeError, ValueError) as fehler:
                raise ValueError(f"{pfad}, Zeile {nr}: {fehler}") from fehler
            truhe = zeile["truhe"]
            stand[truhe] = max(stand.get(truhe, wert), wert)
    return stand


def pruefe(stand: dict, jetzt: datetime) -> list[str]:
    """Eine Meldung je Truhe, um die sich jemand kümmern muss."""
    meldungen = []
    for truhe in TRUHEN:
        if truhe not in stand:
            meldungen.append(f"{truhe}: kein Messwert")
            continue
        zeit, temperatur = stand[truhe]
        if jetzt - zeit > HOECHSTALTER:
            meldungen.append(f"{truhe}: kein Messwert seit {zeit:%H:%M} Uhr")
        elif (urteil := bewerte(temperatur)) != "ok":
            meldungen.append(f"{truhe}: {urteil} ({temperatur} °C um {zeit:%H:%M} Uhr)")
    return meldungen


def main() -> int:
    """Exit-Code 0 alles gut, 1 Meldung, 2 Programmfehler."""
    jetzt = datetime.now().astimezone()
    if len(sys.argv) > 2:
        jetzt = datetime.fromisoformat(sys.argv[2])
    try:
        meldungen = pruefe(lade(sys.argv[1]), jetzt)
    except (OSError, ValueError) as fehler:
        print(f"Kühlwacht gescheitert: {fehler}", file=sys.stderr)
        return 2
    print("\n".join(meldungen) or "alle Truhen in Ordnung")
    return 1 if meldungen else 0


if __name__ == "__main__":
    sys.exit(main())
