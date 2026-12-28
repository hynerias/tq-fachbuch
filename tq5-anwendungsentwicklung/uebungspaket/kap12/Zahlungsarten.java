
record Geld(BigDecimal wert) implements Comparable<Geld> {
    static final Geld NULL = new Geld("0");

    Geld {                                           // kompakter Konstruktor
        Objects.requireNonNull(wert, "Betrag fehlt");
        wert = wert.setScale(2, RoundingMode.UNNECESSARY);   // höchstens zwei Stellen
    }
    Geld(String text) { this(new BigDecimal(text)); }

    Geld plus(Geld g) { return new Geld(wert.add(g.wert)); }
    Geld mal(int n)   { return new Geld(wert.multiply(BigDecimal.valueOf(n))); }
    @Override public int compareTo(Geld g) { return wert.compareTo(g.wert); }
    @Override public String toString() { return wert.toString().replace('.', ',') + " €"; }
}


sealed interface Zahlung permits Bar, Karte, Gutschein { }
record Bar(Geld betrag, Geld gegeben) implements Zahlung { }
record Karte(Geld betrag, String letzteVier) implements Zahlung { }
record Gutschein(Geld betrag, int nummer) implements Zahlung { }

String zeile(Zahlung z) {
    return switch (z) {
        case Bar(Geld b, Geld g) when g.compareTo(b) < 0 -> "zu wenig gegeben";
        case Bar(Geld b, Geld g)      -> "bar " + b + ", gegeben " + g;
        case Karte(Geld b, String v)  -> "Karte ****" + v + " " + b;
        case Gutschein(Geld b, _)     -> "Gutschein " + b;
    };
}

void main() {
    var preis = new Geld("4.80");
    IO.println(zeile(new Bar(preis, new Geld("10"))));
    IO.println(zeile(new Bar(preis, new Geld("2"))));
    IO.println(zeile(new Karte(preis, "4711")));
    IO.println(zeile(new Gutschein(preis, 88)));
}
