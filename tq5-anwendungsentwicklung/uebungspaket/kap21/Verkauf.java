import java.util.*;
import javafx.application.*;
import javafx.beans.binding.*;
import javafx.beans.property.*;
import javafx.collections.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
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


public class Verkauf extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var vm = new VerkaufViewModel();

        var artikel = new TableColumn<Zeile, String>("Artikel");
        artikel.setCellValueFactory(c -> new ReadOnlyStringWrapper(c.getValue().artikel));
        var menge = new TableColumn<Zeile, Number>("Menge");
        menge.setCellValueFactory(c -> c.getValue().menge);
        var tabelle = new TableView<>(vm.zeilen);
        tabelle.getColumns().setAll(List.of(artikel, menge));
        tabelle.setPlaceholder(new Label("Noch nichts im Korb"));
        tabelle.setColumnResizePolicy(TableView.CONSTRAINED_RESIZE_POLICY_FLEX_LAST_COLUMN);
        tabelle.setPrefSize(420, 130);

        var summe = new Label();
        summe.textProperty().bind(vm.summe);
        var bezahlen = new Button("Bezahlen");
        bezahlen.disableProperty().bind(vm.darfBezahlen.not());
        var brot = new Button("+ Brötchen");
        brot.setOnAction(e -> vm.hinzufuegen("Brötchen", 45));

        var unten = new HBox(12, brot, summe, bezahlen);
        unten.setAlignment(Pos.CENTER_LEFT);
        var box = new VBox(10, tabelle, unten);
        box.setPadding(new Insets(12));
        fenster.setScene(new Scene(box));
        fenster.show();
        vm.hinzufuegen("Franzbrötchen", 240); for (int i = 0; i < 4; i++) brot.fire();
    }
}
