
<T extends Comparable<T>> T groesster(List<T> werte) {
    if (werte.isEmpty()) throw new NoSuchElementException("Liste ist leer");
    T bisher = werte.getFirst();
    for (T w : werte) if (w.compareTo(bisher) > 0) bisher = w;
    return bisher;
}

double summe(Collection<? extends Number> zahlen) {      // Integer, Double, BigDecimal …
    double s = 0;
    for (Number n : zahlen) s += n.doubleValue();
    return s;
}

void main() {
    IO.println(groesster(List.of(12, 40, 7)));
    IO.println(groesster(List.of("Zopf", "Amerikaner")));
    IO.println(summe(List.of(1, 2.5, 3)));
}
