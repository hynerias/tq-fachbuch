
class Schlecht {
    final int nr;
    Schlecht(int nr) { this.nr = nr; }
    @Override public boolean equals(Object o) { return o instanceof Schlecht s && s.nr == nr; }
}
class Gut extends Schlecht {
    Gut(int nr) { super(nr); }
    @Override public int hashCode() { return Integer.hashCode(nr); }
}

void main() {
    IO.println(new Schlecht(7).equals(new Schlecht(7)));
    IO.println(new HashSet<>(List.of(new Schlecht(7))).contains(new Schlecht(7)));
    IO.println(new HashSet<>(List.of(new Gut(7))).contains(new Gut(7)));
}
