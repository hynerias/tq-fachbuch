"""Meldet Rechner mit wenig freiem Platz."""
import csv
import sys

GRENZE_PROZENT = 10


def lade_inventar(pfad):
    """Liest das Inventar als Liste von Wörterbüchern."""
    with open(pfad, encoding="utf-8", newline="") as datei:
        return list(csv.DictReader(datei, delimiter=";"))


def frei_prozent(rechner):
    """Freier Platz in Prozent."""
    return float(rechner["FreiGB"]) / float(rechner["GroesseGB"]) * 100


def knappe_rechner(inventar, grenze=GRENZE_PROZENT):
    """Alle Rechner unter der Grenze, in der Reihenfolge des Inventars."""
    return [r for r in inventar if frei_prozent(r) < grenze]


def main():
    """Gibt für jeden knappen Rechner eine Zeile aus."""
    for rechner in knappe_rechner(lade_inventar(sys.argv[1])):
        print(f"{rechner['Name']}: nur noch {frei_prozent(rechner):.1f} % frei")


if __name__ == "__main__":
    main()
