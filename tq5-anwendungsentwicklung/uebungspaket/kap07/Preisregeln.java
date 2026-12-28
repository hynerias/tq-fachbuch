
interface Preisregel { BigDecimal rechne(BigDecimal einzel, int menge); }

BigDecimal mal(BigDecimal b, String faktor) {
    return b.multiply(new BigDecimal(faktor)).setScale(2, RoundingMode.HALF_UP);
}

void main() {
    Preisregel normal   = (e, m) -> e.multiply(BigDecimal.valueOf(m));
    Preisregel dutzend  = (e, m) -> mal(normal.rechne(e, m), m >= 12 ? "0.90" : "1.00");
    Preisregel feierabend = (e, m) -> mal(normal.rechne(e, m), "0.50");

    Map<String, Preisregel> regeln = new LinkedHashMap<>();
    regeln.put("normal", normal);
    regeln.put("dutzend", dutzend);
    regeln.put("feierabend", feierabend);

    var preis = new BigDecimal("2.40");
    regeln.forEach((name, r) -> IO.println(name + ": " + r.rechne(preis, 12) + " €"));
}
