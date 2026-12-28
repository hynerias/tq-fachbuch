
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

void main() {
    Geld a = new Geld("2.4"), b = new Geld("2.40");
    IO.println(a + " gleich " + b + ": " + a.equals(b));
    IO.println("Zwölf Stück: " + a.mal(12));
    IO.println("double: " + (0.1 + 0.2));
    try {
        new Geld("2.405");
    } catch (ArithmeticException e) {
        IO.println("Drei Nachkommastellen: " + e.getMessage());
    }
}
