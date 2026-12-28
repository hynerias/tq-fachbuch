"""Auswählen, sortieren und formatieren der Fristenliste."""
from datetime import date

from .modelle import Frist


def auswahl(fristen: list[Frist], heute: date, tage: int = 14) -> list[Frist]:
    """Überfällige und bald fällige Fristen, die dringendsten zuerst."""
    if tage < 0:
        raise ValueError("tage darf nicht negativ sein")
    treffer = [f for f in fristen if f.rest_tage(heute) <= tage]
    return sorted(treffer, key=lambda f: (f.faellig, f.mandant))


def resttext(rest: int) -> str:
    """Macht aus einer Zahl eine Angabe, die Frau Kurz versteht."""
    if rest < 0:
        return f"seit {-rest} Tg. ÜBERFÄLLIG" if rest < -1 else "seit gestern ÜBERFÄLLIG"
    if rest == 0:
        return "HEUTE"
    if rest == 1:
        return "morgen"
    return f"in {rest} Tagen"


def formatiere(fristen: list[Frist], heute: date) -> str:
    """Die Liste als Text für den Drucker."""
    kopf = f"Fristen, Stand {heute:%d.%m.%Y}, {len(fristen)} Einträge"
    zeilen = [kopf, "=" * len(kopf)]
    for f in fristen:
        rest = resttext(f.rest_tage(heute))
        zeilen.append(f"{f.faellig:%d.%m.}  {f.kuerzel:<4}{f.mandant:<22}{f.bezeichnung:<28}{rest}")
    if not fristen:
        zeilen.append("Keine Fristen. Wirklich keine, das Programm hat nachgesehen.")
    return "\n".join(zeilen) + "\n"
