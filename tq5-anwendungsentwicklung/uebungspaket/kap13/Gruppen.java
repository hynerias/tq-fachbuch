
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
    BigDecimal gesamt = VERKAEUFE.stream().map(Verkauf::betrag)
        .reduce(BigDecimal.ZERO, BigDecimal::add);
    IO.println("Umsatz: " + gesamt + " €");

    Map<String, Integer> stueck = VERKAEUFE.stream()
        .collect(Collectors.groupingBy(Verkauf::artikel, TreeMap::new,
                 Collectors.summingInt(Verkauf::menge)));
    IO.println(stueck);

    String bester = stueck.entrySet().stream()
        .filter(e -> !e.getKey().equals("Brötchen"))
        .max(Map.Entry.comparingByValue()).map(Map.Entry::getKey).orElse("-");
    IO.println("Meistverkauft außer Brötchen: " + bester);

    Map<Boolean, List<String>> geteilt = VERKAEUFE.stream()
        .collect(Collectors.partitioningBy(x -> x.menge() > 20,
                 Collectors.mapping(Verkauf::filiale, Collectors.toList())));
    IO.println(geteilt);
}
