
void main() {
    var liste = new ArrayList<Integer>();
    for (int i = 0; i < 200_000; i++) liste.add(i);
    var menge = new HashSet<>(liste);
    IO.println("Liste: " + dauer(liste) + " ms");
    IO.println("Menge: " + dauer(menge) + " ms");
}

long dauer(Collection<Integer> daten) {
    long start = System.nanoTime();
    int gefunden = 0;
    for (int i = 0; i < 2_000; i++) if (daten.contains(i * 100)) gefunden++;
    if (gefunden != 2_000) throw new IllegalStateException();
    return (System.nanoTime() - start) / 1_000_000;
}
