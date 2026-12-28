import javafx.beans.binding.*;
import javafx.beans.property.*;
import javafx.collections.*;
class Zeile {
    final String artikel;
    final int cent;
    final IntegerProperty menge = new SimpleIntegerProperty(1);
    Zeile(String artikel, int cent) { this.artikel = artikel; this.cent = cent; }
}

class VerkaufViewModel {
    // meldet Einfügen, Entfernen und jede Änderung einer Menge
    final ObservableList<Zeile> zeilen =
        FXCollections.observableArrayList(z -> new javafx.beans.Observable[] {z.menge});
    final StringProperty suche = new SimpleStringProperty("");
    final StringBinding summe = Bindings.createStringBinding(this::rechne, zeilen);
    final BooleanBinding darfBezahlen = Bindings.isNotEmpty(zeilen);

    void hinzufuegen(String artikel, int cent) {
        for (Zeile z : zeilen)
            if (z.artikel.equals(artikel)) { z.menge.set(z.menge.get() + 1); return; }
        zeilen.add(new Zeile(artikel, cent));
    }

    void entfernen(Zeile z) { zeilen.remove(z); }

    private String rechne() {
        int cent = zeilen.stream().mapToInt(z -> z.cent * z.menge.get()).sum();
        return String.format("%d,%02d €", cent / 100, cent % 100);
    }
}

void main() {
    var vm = new VerkaufViewModel();
    IO.println(vm.summe.get() + ", bezahlen: " + vm.darfBezahlen.get());
    vm.hinzufuegen("Franzbrötchen", 240);
    vm.hinzufuegen("Franzbrötchen", 240);
    vm.hinzufuegen("Brötchen", 45);
    IO.println(vm.summe.get() + ", bezahlen: " + vm.darfBezahlen.get());
    vm.zeilen.getFirst().menge.set(6);
    IO.println(vm.summe.get());
}
