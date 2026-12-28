"""Die Frist als Datenklasse."""
from dataclasses import dataclass
from datetime import date


@dataclass(frozen=True)
class Frist:
    """Eine Frist eines Mandanten."""

    frist_id: int
    mandant: str
    bezeichnung: str
    faellig: date
    kuerzel: str

    def rest_tage(self, heute: date) -> int:
        """Tage bis zur Fälligkeit, negativ heißt überfällig."""
        return (self.faellig - heute).days

    def ist_ueberfaellig(self, heute: date) -> bool:
        """True, wenn der Tag vorbei ist."""
        return self.rest_tage(heute) < 0
