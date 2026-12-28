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

class AktionTabelleTest {
    @ParameterizedTest(name = "{0} Stück kosten {1} Cent")
    @CsvSource({ "1, 45", "9, 405", "10, 300", "11, 345", "19, 705", "20, 600" })
    void preise(int menge, int cent) {
        assertEquals(cent, Aktion.preis(menge));
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, Integer.MIN_VALUE})
    void ungueltigeMengen(int menge) {
        assertThrows(IllegalArgumentException.class, () -> Aktion.preis(menge));
    }
}
