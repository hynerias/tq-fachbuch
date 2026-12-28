import javafx.application.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Kassenfenster extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var suche = new TextField();
        suche.setPromptText("Artikel suchen");
        HBox.setHgrow(suche, Priority.ALWAYS);              // Suchfeld nimmt den freien Platz
        var oben = new HBox(8, new Label("Jork, Kasse 1"), suche);
        oben.setAlignment(Pos.CENTER_LEFT);

        var kacheln = new TilePane(8, 8);                   // bricht von selbst um
        for (String a : new String[] {"Brötchen", "Franzbrötchen", "Butterkuchen",
                                      "Zopf", "Quarkball", "Roggenbrot"}) {
            var k = new Button(a);
            k.setPrefSize(130, 60);
            kacheln.getChildren().add(k);
        }

        var platz = new Region();                           // unsichtbare Feder
        HBox.setHgrow(platz, Priority.ALWAYS);
        var bezahlen = new Button("Bezahlen");
        bezahlen.setMinSize(120, 48);                       // schrumpft nie darunter
        var unten = new HBox(8, new Label("Summe 7,20 €"), platz, bezahlen);
        unten.setAlignment(Pos.CENTER_LEFT);

        var wurzel = new BorderPane(kacheln, oben, null, unten, null);
        wurzel.setPadding(new Insets(12));
        BorderPane.setMargin(kacheln, new Insets(12, 0, 12, 0));
        fenster.setScene(new Scene(wurzel, 580, 260));
        fenster.setMinWidth(320);
        fenster.show();
    }
}
