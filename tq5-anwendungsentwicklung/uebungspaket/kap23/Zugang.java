import javafx.application.*;
import javafx.geometry.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.scene.input.*;
import javafx.scene.layout.*;
import javafx.stage.*;
public class Zugang extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) {
        var suche = new TextField();
        var label = new Label("_Suche");
        label.setMnemonicParsing(true);
        label.setLabelFor(suche);                        // verbindet Beschriftung und Feld

        var loeschen = new Button("✕");
        loeschen.setAccessibleText("Suche leeren");      // sonst liest er „Kreuz“
        loeschen.setTooltip(new Tooltip("Suche leeren"));
        loeschen.setOnAction(e -> suche.clear());

        var bezahlen = new Button("_Bezahlen (F9)");     // Alt+B
        bezahlen.setAccessibleHelp("Schließt den Verkauf ab und öffnet die Zahlung");

        var box = new HBox(8, label, suche, loeschen, bezahlen);
        box.setAlignment(Pos.CENTER_LEFT);
        box.setPadding(new Insets(16));
        var szene = new Scene(box);
        szene.getAccelerators().put(new KeyCodeCombination(KeyCode.F9), bezahlen::fire);
        fenster.setScene(szene);
        fenster.show();

        for (Node n : box.getChildren())
            if (n instanceof Labeled k
                    && k.getAccessibleText() == null && k.getText().length() < 2)
                IO.println("Ohne Namen: " + k);
        IO.println("Prüfung fertig");
    }
}
