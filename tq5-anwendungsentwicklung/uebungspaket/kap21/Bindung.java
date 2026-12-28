import javafx.beans.binding.*;
import javafx.beans.property.*;
void main() {
    var menge = new SimpleIntegerProperty(2);
    var preis = new SimpleIntegerProperty(240);          // Cent

    // berechnet: folgt beiden Quellen
    NumberBinding summe = menge.multiply(preis);
    var anzeige = new SimpleStringProperty();
    anzeige.bind(Bindings.format("%.2f €", summe.divide(100.0)));   // in eine Richtung
    IO.println(anzeige.get());
    menge.set(6);
    IO.println(anzeige.get());

    // in beide Richtungen
    var feld = new SimpleStringProperty("Kurz");
    var name = new SimpleStringProperty();
    name.bindBidirectional(feld);
    name.set("Albers");
    IO.println(feld.get());

    try {
        anzeige.set("umsonst");
    } catch (RuntimeException e) {
        IO.println(e.getMessage());
    }
}
