
record Verkauf(String artikel, String gruppe, String filiale, int menge, BigDecimal betrag) { }

List<Verkauf> VERKAEUFE = List.of(
    v("Butterkuchen",  "Kuchen",   "Stade",     14, "39.20"),
    v("Franzbrötchen", "Gebäck",   "Jork",      31, "74.40"),
    v("Brötchen",      "Brötchen", "Stade",    210, "94.50"),
    v("Butterkuchen",  "Kuchen",   "Jork",       9, "25.20"),
    v("Franzbrötchen", "Gebäck",   "Buxtehude", 52, "124.80"),
    v("Storno",        "Sonstiges","Jork",       0, "0.00"));

Verkauf v(String a, String g, String f, int m, String b) {
    return new Verkauf(a, g, f, m, new BigDecimal(b));
}

void main() {
    // „Welche Artikel haben mindestens 30 Euro gebracht, der größte Betrag zuerst?“
    VERKAEUFE.stream()
        .filter(x -> x.betrag().compareTo(new BigDecimal("30")) >= 0)
        .sorted(Comparator.comparing(Verkauf::betrag).reversed())
        .map(x -> x.artikel() + " in " + x.filiale() + ": " + x.betrag())
        .forEach(IO::println);
}
