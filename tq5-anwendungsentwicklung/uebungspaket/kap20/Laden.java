import javafx.application.*;
import javafx.concurrent.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Laden extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var knopf = new Button("Bestellungen laden");
        var abbrechen = new Button("Abbrechen");
        var balken = new ProgressBar(0);
        var text = new Label("bereit");

        knopf.setOnAction(e -> {
            var aufgabe = new Task<Integer>() {
                @Override protected Integer call() throws Exception {
                    for (int i = 1; i <= 40; i++) {
                        if (isCancelled()) return i;
                        Thread.sleep(40);                       // hier wäre die Abfrage
                        updateProgress(i, 40);
                        updateMessage("Bestellung " + i + " von 40");
                    }
                    return 40;
                }
            };
            balken.progressProperty().bind(aufgabe.progressProperty());
            text.textProperty().bind(aufgabe.messageProperty());
            knopf.disableProperty().bind(aufgabe.runningProperty());
            abbrechen.setOnAction(x -> aufgabe.cancel());
            aufgabe.setOnFailed(x -> aufgabe.getException().printStackTrace());
            Thread.ofVirtual().start(aufgabe);
        });

        balken.setPrefWidth(300);
        var box = new VBox(10, new HBox(8, knopf, abbrechen), balken, text);
        box.setPadding(new Insets(16));
        fenster.setScene(new Scene(box));
        fenster.show();
        knopf.fire();
    }
}
