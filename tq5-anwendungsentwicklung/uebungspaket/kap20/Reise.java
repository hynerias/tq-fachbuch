import javafx.application.*;
import javafx.event.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Reise extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var knopf = new Button("Bezahlen");
        var leiste = new HBox(knopf);
        var wurzel = new VBox(leiste);

        wurzel.addEventFilter(ActionEvent.ACTION, e -> IO.println("1 Filter Wurzel"));
        knopf.setOnAction(e -> IO.println("2 Handler Knopf"));
        leiste.addEventHandler(ActionEvent.ACTION, e -> {
            IO.println("3 Handler Leiste, hier ist Schluss");
            e.consume();
        });
        wurzel.addEventHandler(ActionEvent.ACTION, e -> IO.println("4 kommt nie an"));

        fenster.setScene(new Scene(wurzel));
        fenster.show();
        knopf.fire();                                    // so klickt auch ein Test
    }
}
