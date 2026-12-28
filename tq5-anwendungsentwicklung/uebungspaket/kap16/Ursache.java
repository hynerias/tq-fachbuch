
class BestellungNichtGespeichert extends RuntimeException {
    final int nummer;
    BestellungNichtGespeichert(int nummer, Throwable ursache) {
        super("Bestellung " + nummer + " konnte nicht gespeichert werden", ursache);
        this.nummer = nummer;
    }
}

void schreibe(Path datei, String text) throws IOException { Files.writeString(datei, text); }

void speichere(int nummer) {
    try {
        schreibe(Path.of("/gibt/es/nicht/" + nummer + ".json"), "{}");
    } catch (IOException e) {
        throw new BestellungNichtGespeichert(nummer, e);
    }
}

void main() {
    try {
        speichere(5010);
    } catch (BestellungNichtGespeichert e) {
        IO.println(e.getMessage());
        IO.println("Ursache: " + e.getCause());
    }
}
