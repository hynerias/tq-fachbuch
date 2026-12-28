
record Artikel(int nummer, String name, BigDecimal preis) { }

class Bonposition {
    private final Artikel artikel;
    private final int menge;
    private final BigDecimal einzelpreis;

    Bonposition(Artikel artikel, int menge) {
        this.artikel = artikel;
        this.menge = menge;
        this.einzelpreis = artikel.preis();   // Preis von heute festhalten
    }
    BigDecimal betrag() { return einzelpreis.multiply(BigDecimal.valueOf(menge)); }
}

class Bon {
    private final List<Bonposition> positionen = new ArrayList<>();   // Komposition

    public void buche(Artikel a, int n) { positionen.add(new Bonposition(a, n)); }
    public BigDecimal summe() {
        return positionen.stream().map(Bonposition::betrag)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}

void main() {
    var franz = new Artikel(12, "Franzbrötchen", new BigDecimal("2.20"));
    var bon = new Bon();
    bon.buche(franz, 3);
    bon.buche(new Artikel(1, "Brötchen", new BigDecimal("0.45")), 6);
    IO.println("Summe: " + bon.summe() + " €");
}
