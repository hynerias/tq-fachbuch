
abstract class Zahlung {
    protected final BigDecimal betrag;
    protected Zahlung(String betrag) { this.betrag = new BigDecimal(betrag); }

    abstract String ausfuehren();                    // muss jede Unterklasse liefern
    final String beleg() { return ausfuehren() + " (" + betrag + " €)"; }
}

class Barzahlung extends Zahlung {
    private final BigDecimal gegeben;
    Barzahlung(String betrag, String gegeben) {
        super(betrag);
        this.gegeben = new BigDecimal(gegeben);
    }
    @Override String ausfuehren() { return "Rückgeld " + gegeben.subtract(betrag) + " €"; }
}

class Kartenzahlung extends Zahlung {
    Kartenzahlung(String betrag) { super(betrag); }
    @Override String ausfuehren() { return "Karte genehmigt"; }
}

class Gutscheinzahlung extends Zahlung {
    Gutscheinzahlung(String betrag) { super(betrag); }
    @Override String ausfuehren() { return "Gutschein entwertet"; }
}

void main() {
    List<Zahlung> heute = List.of(new Barzahlung("4.80", "10.00"),
            new Kartenzahlung("28.80"), new Gutscheinzahlung("5.00"));
    for (Zahlung z : heute) IO.println(z.beleg());
}
