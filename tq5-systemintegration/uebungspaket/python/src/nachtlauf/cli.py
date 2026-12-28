"""Aufruf von der Kommandozeile."""
import argparse
import logging
from datetime import date

from . import __version__
from .druck import drucke
from .fehler import NachtlaufFehler
from .konfig import lade_konfig
from .liste import auswahl, formatiere
from .pruefungen import platte_belegt, sicherung_alter
from .quelle import CsvQuelle

log = logging.getLogger("nachtlauf")

OK, WARNUNG, FEHLER = 0, 1, 2


def argumente(argv=None):
    """Beschreibt die Schalter."""
    p = argparse.ArgumentParser(prog="nachtlauf", description="Nachtlauf der Kanzlei")
    p.add_argument("-k", "--konfig", default="/etc/nachtlauf.toml", help="Konfigurationsdatei")
    p.add_argument("--heute", type=date.fromisoformat, default=date.today(), help="JJJJ-MM-TT")
    p.add_argument("--trocken", action="store_true", help="anzeigen statt drucken")
    p.add_argument("-v", "--verbose", action="store_true", help="auch DEBUG melden")
    p.add_argument("--version", action="version", version=__version__)
    return p.parse_args(argv)


def pruefe_server(konfig) -> int:
    """Platte und Sicherung prüfen. Liefert OK oder WARNUNG."""
    ergebnis = OK
    belegt = platte_belegt(konfig.sicherung)
    log.debug("Platte belegt: %d %%", belegt)
    if belegt >= konfig.platte_warnung:
        log.warning("Platte zu %d %% belegt, Grenze %d %%", belegt, konfig.platte_warnung)
        ergebnis = WARNUNG
    alter = sicherung_alter(konfig.sicherung)
    if alter is None:
        log.warning("Keine Sicherung in %s", konfig.sicherung)
        ergebnis = WARNUNG
    elif alter > konfig.sicherung_max_stunden:
        log.warning("Jüngste Sicherung ist %.0f Stunden alt", alter)
        ergebnis = WARNUNG
    return ergebnis


def main(argv=None) -> int:
    """Der ganze Nachtlauf. Der Rückgabewert wird zum Exit-Code."""
    args = argumente(argv)
    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(levelname)s %(name)s: %(message)s",
    )
    try:
        konfig = lade_konfig(args.konfig)
        fristen = auswahl(CsvQuelle(konfig.export).lade(), args.heute, konfig.tage)
        text = formatiere(fristen, args.heute)
        if args.trocken:
            print(text, end="")
        else:
            drucke(text, konfig.drucker)
        log.info("%d Fristen auf der Liste", len(fristen))
        return pruefe_server(konfig)
    except NachtlaufFehler as fehler:
        log.error("%s: %s", type(fehler).__name__, fehler)
        return FEHLER
