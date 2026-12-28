
class Bon {
    private final List<String> positionen = new ArrayList<>();
    void buche(String artikel) { positionen.add(artikel); }
    List<String> positionen() { return Collections.unmodifiableList(positionen); }
}

void main() {
    var bon = new Bon();
    bon.buche("Brötchen");
    bon.buche("Butterkuchen");
    try {
        bon.positionen().clear();
    } catch (UnsupportedOperationException e) {
        IO.println("Löschen von außen verhindert");
    }
    IO.println("Noch da: " + bon.positionen());
}
