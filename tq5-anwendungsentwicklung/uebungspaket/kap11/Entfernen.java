
void main() {
    var korb = new ArrayList<>(List.of("Brötchen", "Kringel", "Kringel", "Zopf"));
    try {
        for (String s : korb) if (s.equals("Kringel")) korb.remove(s);
    } catch (ConcurrentModificationException e) {
        IO.println("Beim Durchlaufen geändert: " + korb);
    }
    korb.removeIf(s -> s.equals("Kringel"));
    IO.println("Mit removeIf: " + korb);

    var fest = List.of("Brötchen", "Zopf");
    try { fest.add("Kringel"); }
    catch (UnsupportedOperationException e) { IO.println("List.of ist unveränderlich"); }
}
