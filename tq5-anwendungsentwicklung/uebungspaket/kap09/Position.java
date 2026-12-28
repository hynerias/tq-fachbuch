
class Position {
    private final String artikel;
    private final BigDecimal einzelpreis;
    private int menge;

    Position(String artikel, BigDecimal einzelpreis, int menge) {
        if (artikel == null || artikel.isBlank())
            throw new IllegalArgumentException("Artikel fehlt");
        if (einzelpreis.signum() < 0)
            throw new IllegalArgumentException("Preis negativ: " + einzelpreis);
        this.artikel = artikel.strip();
        this.einzelpreis = einzelpreis;
        setMenge(menge);
    }

    final void setMenge(int menge) {
        if (menge < 1 || menge > 999)
            throw new IllegalArgumentException("Menge muss 1 bis 999 sein: " + menge);
        this.menge = menge;
    }

    BigDecimal betrag() { return einzelpreis.multiply(BigDecimal.valueOf(menge)); }
    @Override public String toString() {
        return menge + " x " + artikel + " = " + betrag();
    }
}

void main() {
    var p = new Position(" Franzbrötchen ", new BigDecimal("2.40"), 2);
    IO.println(p);
    try {
        p.setMenge(-1);
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
    IO.println(p);
}
