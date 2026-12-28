
record Regel<T>(Predicate<T> gut, String hinweis) {
    static <T> List<String> pruefe(T wert, List<Regel<T>> regeln) {
        return regeln.stream().filter(r -> !r.gut().test(wert)).map(Regel::hinweis).toList();
    }
}

LocalDate liesDatum(String text) {                      // 31.02. wird abgelehnt
    return LocalDate.parse(text.strip(),
        DateTimeFormatter.ofPattern("d.M.uuuu").withResolverStyle(ResolverStyle.STRICT));
}

boolean ibanGueltig(String eingabe) {
    String iban = eingabe.replaceAll("\\s", "").toUpperCase(Locale.ROOT);
    if (!iban.matches("[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}")) return false;
    if (iban.startsWith("DE") && iban.length() != 22) return false;
    String umgestellt = iban.substring(4) + iban.substring(0, 4);
    var zahl = new StringBuilder();
    for (char c : umgestellt.toCharArray()) zahl.append(Character.getNumericValue(c));
    return new BigInteger(zahl.toString()).mod(BigInteger.valueOf(97)).intValue() == 1;
}

void main() {
    var menge = List.of(new Regel<Integer>(m -> m >= 1, "Bitte mindestens 1 eingeben."),
                        new Regel<Integer>(m -> m <= 999, "Bitte höchstens 999 eingeben."));
    IO.println(Regel.pruefe(12, menge));
    IO.println(Regel.pruefe(1200, menge));

    IO.println(liesDatum("1.9.2029"));
    try { liesDatum("31.2.2030"); }
    catch (DateTimeParseException e) { IO.println("31.2.2030 gibt es nicht"); }

    IO.println(ibanGueltig("DE89 3704 0044 0532 0130 00"));
    IO.println(ibanGueltig("DE89 3704 0044 0532 0103 00"));     // zwei Ziffern vertauscht
}
