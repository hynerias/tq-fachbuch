import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
class Aktion {
    private static final int EINZEL = 45;                // Cent
    private static final int ZEHNER = 300;

    static int preis(int menge) {
        if (menge < 1) throw new IllegalArgumentException("Menge muss mindestens 1 sein");
        return menge / 10 * ZEHNER + menge % 10 * EINZEL;
    }
}

class AktionTest {
    @Test
    @DisplayName("Elf Brötchen: ein Zehnerpack und ein einzelnes")
    void elfBroetchen() {
        int menge = 11;                                  // Arrange

        int preis = Aktion.preis(menge);                 // Act

        assertEquals(345, preis);              // Assert: erst Erwartung, dann Ergebnis
    }

    @Test
    void nullStueckWirdAbgelehnt() {
        var e = assertThrows(IllegalArgumentException.class, () -> Aktion.preis(0));
        assertTrue(e.getMessage().contains("mindestens 1"));
    }
}
