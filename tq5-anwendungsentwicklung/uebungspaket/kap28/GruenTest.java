import org.junit.jupiter.api.*;
import org.junit.jupiter.params.*;
import org.junit.jupiter.params.provider.*;
import static org.junit.jupiter.api.Assertions.*;
class Aktion {
    static int preis(int menge) {
        if (menge < 1) throw new IllegalArgumentException("Menge muss mindestens 1 sein");
        return menge / 10 * 300 + Math.min(menge % 10 * 45, 300);
    }
}
class GruenTest {
    @ParameterizedTest(name = "{0} Stück kosten {1} Cent")
    @CsvSource({ "1, 45", "6, 270", "7, 300", "9, 300", "10, 300", "11, 345", "17, 600" })
    void preise(int menge, int cent) { assertEquals(cent, Aktion.preis(menge)); }
}
