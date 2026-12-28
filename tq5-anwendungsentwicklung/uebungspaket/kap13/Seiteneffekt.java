
void main() {
    int[] zaehler = {0};
    IntStream.range(0, 1_000_000).parallel().forEach(i -> zaehler[0]++);   // falsch
    long richtig = IntStream.range(0, 1_000_000).parallel().count();
    IO.println("mit Seiteneffekt vollständig? " + (zaehler[0] == 1_000_000));
    IO.println("mit count: " + richtig);
}
