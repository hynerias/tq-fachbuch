import org.junit.jupiter.api.*;
import org.junit.jupiter.params.*;
import org.junit.jupiter.params.provider.*;
import static org.junit.jupiter.api.Assertions.*;
class Aktion {
    private static final int EINZEL = 45;                // Cent
    private static final int ZEHNER = 300;

    static int preis(int menge) {
        if (menge < 1) throw new IllegalArgumentException("Menge muss mindestens 1 sein");
        return menge / 10 * ZEHNER + menge % 10 * EINZEL;
    }
}

class RotTest {
    @ParameterizedTest(name = "{0} Stück kosten {1} Cent")
    @CsvSource({ "6, 270", "7, 300", "17, 600" })
    void abSiebenGibtEsZehn(int menge, int cent) {
        assertEquals(cent, Aktion.preis(menge));
    }
}
