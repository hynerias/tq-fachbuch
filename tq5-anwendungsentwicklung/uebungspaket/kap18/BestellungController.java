import javafx.fxml.*;
import javafx.scene.control.*;

public class BestellungController {
    @FXML private TextField name;
    @FXML private Spinner<Integer> menge;
    @FXML private Label meldung;

    @FXML private void initialize() {                  // läuft nach dem Laden
        menge.setValueFactory(new SpinnerValueFactory.IntegerSpinnerValueFactory(1, 200, 12));
    }

    @FXML private void speichern() {
        meldung.setText(menge.getValue() + " Stück für " + name.getText() + " vorgemerkt");
    }
}
