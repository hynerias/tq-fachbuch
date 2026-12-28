
enum Steuersatz {
    ERMAESSIGT(7), NORMAL(19), FREI(0);

    private final int prozent;
    Steuersatz(int prozent) { this.prozent = prozent; }

    BigDecimal anteilVon(BigDecimal brutto) {
        return brutto.multiply(BigDecimal.valueOf(prozent))
            .divide(BigDecimal.valueOf(100 + prozent), 2, RoundingMode.HALF_UP);
    }
}

void main() {
    for (Steuersatz s : Steuersatz.values())
        IO.println(s + ": " + s.anteilVon(new BigDecimal("10.70")) + " €");
    IO.println(Steuersatz.valueOf("NORMAL").ordinal());
    try {
        Steuersatz.valueOf("Jork");
    } catch (IllegalArgumentException e) {
        IO.println(e.getMessage());
    }
}
