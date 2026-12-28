
class Bon {
    final int nummer;
    private final List<Consumer<Bon>> zuhoerer = new ArrayList<>();
    Bon(int nummer) { this.nummer = nummer; }

    void beiBezahlt(Consumer<Bon> z) { zuhoerer.add(z); }
    void bezahle() { zuhoerer.forEach(z -> z.accept(this)); }
}

void main() {
    var bon = new Bon(4711);
    bon.beiBezahlt(b -> IO.println("Drucker: Bon " + b.nummer));
    bon.beiBezahlt(b -> IO.println("Lager:   Bestand verringern"));
    bon.beiBezahlt(b -> IO.println("Anzeige: +1"));
    bon.bezahle();
}
