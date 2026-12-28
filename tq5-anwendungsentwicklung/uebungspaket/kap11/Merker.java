
class Merker<K, V> {
    private final int platz;
    private final LinkedHashMap<K, V> daten = new LinkedHashMap<>(16, 0.75f, true);
    Merker(int platz) { this.platz = platz; }

    V hole(K schluessel, Function<K, V> laden) {
        V wert = daten.get(schluessel);
        if (wert == null) {
            wert = laden.apply(schluessel);
            daten.put(schluessel, wert);
            if (daten.size() > platz) daten.pollFirstEntry();   // am längsten unbenutzt
        }
        return wert;
    }
    Set<K> schluessel() { return daten.keySet(); }
}

void main() {
    var preise = new Merker<String, Integer>(2);
    Function<String, Integer> laden = name -> {
        IO.println("lade " + name);
        return name.length() * 10;
    };
    preise.hole("Kringel", laden);
    preise.hole("Quarkball", laden);
    preise.hole("Kringel", laden);       // schon da
    preise.hole("Zopf", laden);          // Quarkball fliegt raus
    IO.println(preise.schluessel());
}
