
class Bestellung {
    private final String kunde;
    private final LocalDate abholung;
    private final List<String> positionen;

    Bestellung(String kunde, LocalDate abholung, List<String> positionen) {
        this.kunde = Objects.requireNonNull(kunde, "Kunde fehlt");
        this.abholung = Objects.requireNonNull(abholung, "Abholtag fehlt");
        this.positionen = new ArrayList<>(positionen);     // eigene Kopie
    }
    Bestellung(String kunde, LocalDate abholung) {         // Verkettung
        this(kunde, abholung, List.of());
    }
    Bestellung(Bestellung vorlage, LocalDate neuerTag) {   // Kopie für nächste Woche
        this(vorlage.kunde, neuerTag, vorlage.positionen);
    }
    void buche(String artikel) { positionen.add(artikel); }
    @Override public String toString() {
        return abholung + " " + kunde + " " + positionen;
    }
}

void main() {
    var samstag = new Bestellung("Petersen", LocalDate.of(2029, 7, 14));
    samstag.buche("20 Brötchen");
    var naechste = new Bestellung(samstag, LocalDate.of(2029, 7, 21));
    naechste.buche("1 Butterkuchen");
    IO.println(samstag);
    IO.println(naechste);
}
