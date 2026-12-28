
void main() {
    int[] fertig = {18, 23, 20, 19};
    int rest = 118;
    double schnitt = IntStream.of(fertig).average().orElseThrow();
    int schwach = IntStream.of(fertig).min().orElseThrow();
    IO.println("Durchschnitt: " + schnitt);
    IO.println("erwartet:   " + Math.ceilDiv(rest, (int) schnitt) + " Sprints");
    IO.println("vorsichtig: " + Math.ceilDiv(rest, schwach) + " Sprints");
}
