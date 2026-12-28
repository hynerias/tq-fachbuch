"""Liest die Konfiguration im Format TOML."""
import tomllib
from dataclasses import dataclass
from pathlib import Path

from .fehler import KonfigFehler


@dataclass(frozen=True)
class Konfig:
    """Alle Einstellungen mit Vorgabewerten."""

    export: Path
    sicherung: Path
    drucker: str = "kurz"
    tage: int = 14
    platte_warnung: int = 80
    sicherung_max_stunden: int = 26


def lade_konfig(pfad) -> Konfig:
    """Liest und prüft die Datei. Unbekannte Schlüssel sind ein Fehler."""
    try:
        with open(pfad, "rb") as datei:
            werte = tomllib.load(datei)["nachtlauf"]
        werte["export"] = Path(werte["export"])
        werte["sicherung"] = Path(werte["sicherung"])
        konfig = Konfig(**werte)
    except OSError as fehler:
        raise KonfigFehler(f"nicht lesbar: {fehler}") from fehler
    except (KeyError, TypeError, tomllib.TOMLDecodeError) as fehler:
        raise KonfigFehler(f"{pfad}: {fehler}") from fehler
    if not 1 <= konfig.platte_warnung <= 99:
        raise KonfigFehler("platte_warnung muss zwischen 1 und 99 liegen")
    return konfig
