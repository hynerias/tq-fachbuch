"""Kleine Prüfungen rund um den Server."""
import shutil
import time
from pathlib import Path


def platte_belegt(pfad) -> int:
    """Belegung des Dateisystems in ganzen Prozent, aufgerundet."""
    werte = shutil.disk_usage(pfad)
    return -(-(werte.total - werte.free) * 100 // werte.total)


def sicherung_alter(ordner, muster="*.tar") -> float | None:
    """Alter der jüngsten Sicherung in Stunden, None ohne Sicherung."""
    zeiten = [p.stat().st_mtime for p in Path(ordner).glob(muster)]
    if not zeiten:
        return None
    return (time.time() - max(zeiten)) / 3600


def aufraeumen(ordner, muster, behalten: int) -> list[Path]:
    """Löscht alte Dateien, behält die jüngsten. Liefert die gelöschten."""
    if behalten < 1:
        raise ValueError("behalten muss mindestens 1 sein")
    dateien = sorted(Path(ordner).glob(muster), key=lambda p: p.name, reverse=True)
    alte = dateien[behalten:]
    for pfad in alte:
        pfad.unlink()
    return alte
