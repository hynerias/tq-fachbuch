import java.time.*;
import javafx.application.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Vorbestellung extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var maske = new GridPane(12, 10);
        maske.setPadding(new Insets(16));
        maske.addRow(0, new Label("Abholtag"), new DatePicker(LocalDate.of(2029, 8, 4)));
        maske.addRow(1, new Label("Name"), new TextField("Kurz"));
        maske.addRow(2, new Label("Telefon"), new TextField("04141 …"));
        maske.addRow(3, new Label("Artikel"), new TextField("Butterkuchen"));
        maske.addRow(4, new Label("Menge"), new Spinner<Integer>(1, 200, 12));

        var speichern = new Button("Bestellung speichern");
        speichern.setDefaultButton(true);           // reagiert auf die Eingabetaste
        var verwerfen = new Button("Verwerfen");
        verwerfen.setCancelButton(true);            // reagiert auf Esc
        maske.add(new HBox(10, verwerfen, speichern), 1, 5);

        fenster.setTitle("Neue Vorbestellung");
        fenster.setScene(new Scene(maske));
        fenster.show();
    }
}
