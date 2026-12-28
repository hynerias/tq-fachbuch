import javafx.application.*;
import javafx.fxml.*;
import javafx.scene.*;
import javafx.scene.control.*;
import javafx.stage.*;
public class BestellungStart extends Application {
    public static void main(String[] args) { launch(args); }

    @Override public void start(Stage fenster) throws Exception {
        Parent maske = FXMLLoader.load(getClass().getResource("/bestellung.fxml"));
        fenster.setScene(new Scene(maske, 420, 185));
        fenster.setTitle("Neue Vorbestellung");
        fenster.show();
        ((TextField) maske.lookup("#name")).setText("Albers"); ((Button) maske.lookup(".button")).fire();
    }
}
