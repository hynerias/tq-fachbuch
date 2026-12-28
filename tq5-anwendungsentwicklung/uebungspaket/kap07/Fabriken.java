
interface Zahlung { String text(); }
record Bar() implements Zahlung { public String text() { return "bar"; } }
record Karte() implements Zahlung { public String text() { return "Karte"; } }

// Einfache Fabrik: eine Methode entscheidet
Zahlung erzeuge(String art) {
    return switch (art) {
        case "bar"   -> new Bar();
        case "karte" -> new Karte();
        default -> throw new IllegalArgumentException("Unbekannte Zahlungsart: " + art);
    };
}

// Factory Method: Unterklassen entscheiden
abstract class Kassiervorgang {
    protected abstract Zahlung neueZahlung();
    final String kassiere(String betrag) {            // fester Ablauf
        return betrag + " € " + neueZahlung().text() + " bezahlt";
    }
}
class Barkasse extends Kassiervorgang {
    protected Zahlung neueZahlung() { return new Bar(); }
}

void main() {
    IO.println("Fabrik: " + erzeuge("karte").text());
    IO.println("Factory Method: " + new Barkasse().kassiere("4.80"));
}
