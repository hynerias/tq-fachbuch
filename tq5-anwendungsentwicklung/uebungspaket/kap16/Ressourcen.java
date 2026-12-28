
record Quelle(String name, boolean klemmt) implements AutoCloseable {
    Quelle { IO.println("öffne " + name); }
    @Override public void close() {
        IO.println("schließe " + name);
        if (klemmt) throw new IllegalStateException(name + " klemmt");
    }
}

void main() {
    try (var verbindung = new Quelle("Verbindung", false);
         var datei = new Quelle("Datei", true)) {
        throw new IllegalArgumentException("Zeile 7 ist kaputt");
    } catch (IllegalArgumentException e) {
        IO.println("gefangen: " + e.getMessage());
        IO.println("außerdem: " + e.getSuppressed()[0].getMessage());
    }
}
