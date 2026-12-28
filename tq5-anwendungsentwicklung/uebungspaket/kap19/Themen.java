import java.time.*;
import javafx.application.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Themen extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var beide = new HBox(maske("tresen.css"), maske("tresen.css", "nacht.css"));
        fenster.setScene(new Scene(beide));
        fenster.show();
    }

    Parent maske(String... stile) {
        var summe = new Label("Summe 28,80 €");
        summe.getStyleClass().add("summe");
        var bezahlen = new Button("Bezahlen");
        bezahlen.getStyleClass().add("hauptknopf");
        var box = new VBox(12, new Label("12 Franzbrötchen"), summe,
                           new HBox(10, new Button("Storno"), bezahlen));
        box.getStyleClass().add("root");                 // hier gelten die Farbnamen
        box.setPadding(new Insets(20));
        for (String s : stile)
            box.getStylesheets().add(getClass().getResource("/" + s).toExternalForm());
        return box;
    }

    static boolean istNacht(LocalTime jetzt) {
        return jetzt.isBefore(LocalTime.of(6, 0)) || jetzt.isAfter(LocalTime.of(20, 0));
    }
}
