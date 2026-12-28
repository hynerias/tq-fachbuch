
class Gutschein {
    protected BigDecimal wert;
    Gutschein(String wert) { this.wert = new BigDecimal(wert); }

    /** Löst den Betrag ein und liefert den Rest. Restwert bleibt gültig. */
    BigDecimal loeseEin(BigDecimal betrag) {
        wert = wert.subtract(betrag);
        return wert;
    }
}

class Aktionsgutschein extends Gutschein {
    Aktionsgutschein(String wert) { super(wert); }
    @Override BigDecimal loeseEin(BigDecimal betrag) {
        throw new UnsupportedOperationException("nur vollständig einlösbar");
    }
}

void main() {
    List<Gutschein> kasse = List.of(
            new Gutschein("20.00"), new Aktionsgutschein("5.00"));
    for (Gutschein g : kasse) {
        try {
            IO.println("Rest: " + g.loeseEin(new BigDecimal("2.40")) + " €");
        } catch (UnsupportedOperationException e) {
            IO.println("Überraschung: " + e.getMessage());
        }
    }
}
