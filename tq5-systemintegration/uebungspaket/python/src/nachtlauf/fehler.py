"""Eigene Fehlerarten, damit der Aufrufer sie unterscheiden kann."""


class NachtlaufFehler(Exception):
    """Basis aller erwarteten Fehler im Nachtlauf."""


class KonfigFehler(NachtlaufFehler):
    """Die Konfiguration fehlt oder ist unbrauchbar."""


class QuelleFehler(NachtlaufFehler):
    """Die Fristen konnten nicht gelesen werden."""


class DruckFehler(NachtlaufFehler):
    """Der Druckauftrag wurde nicht angenommen."""
