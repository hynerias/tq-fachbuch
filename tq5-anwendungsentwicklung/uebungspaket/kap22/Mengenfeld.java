import java.math.*;
import java.time.*;
import java.time.format.*;
import java.util.*;
import java.util.function.*;
import javafx.application.*;
import javafx.beans.property.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
record Regel<T>(Predicate<T> gut, String hinweis) {
    static <T> List<String> pruefe(T wert, List<Regel<T>> regeln) {
        return regeln.stream().filter(r -> !r.gut().test(wert)).map(Regel::hinweis).toList();
    }
}

class Zahlenfeld extends VBox {                         // Komponente aus drei Teilen
    private final TextField feld = new TextField();
    private final Label hinweis = new Label();
    private final List<Regel<Integer>> regeln;

    Zahlenfeld(String titel, List<Regel<Integer>> regeln) {
        super(4);
        this.regeln = regeln;
        var label = new Label(titel);
        label.setLabelFor(feld);
        feld.setTextFormatter(new TextFormatter<String>(
            c -> c.getControlNewText().matches("[0-9]{0,6}") ? c : null));
        feld.focusedProperty().addListener((_, _, hat) -> { if (!hat) pruefe(); });
        hinweis.setStyle("-fx-text-fill: #B3261E;");
        hinweis.setWrapText(true);
        getChildren().addAll(label, feld, hinweis);
    }

    boolean pruefe() {
        var fehler = feld.getText().isEmpty() ? List.of("Bitte eine Menge eingeben.")
                   : Regel.pruefe(Integer.parseInt(feld.getText()), regeln);
        hinweis.setText(fehler.isEmpty() ? "" : "⚠ " + fehler.getFirst());
        return fehler.isEmpty();
    }

    StringProperty textProperty() { return feld.textProperty(); }
}

public class Mengenfeld extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var gut = new Zahlenfeld("Brötchen", List.of(new Regel<>(m -> m <= 999, "–")));
        var schlecht = new Zahlenfeld("Franzbrötchen", List.of(
            new Regel<>(m -> m <= 999, "Bitte höchstens 999 eingeben.")));
        gut.textProperty().set("12");
        schlecht.textProperty().set("1200");
        gut.pruefe();
        schlecht.pruefe();
        var box = new HBox(20, gut, schlecht);
        box.setPadding(new Insets(16));
        fenster.setScene(new Scene(box, 440, 100));
        fenster.show();
    }
}
