import java.time.*;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
class Aktionstag {
    private final Clock uhr;
    Aktionstag(Clock uhr) { this.uhr = uhr; }       // im Betrieb: Clock.systemDefaultZone()
    boolean istHeute() { return LocalDate.now(uhr).getDayOfWeek() == DayOfWeek.TUESDAY; }
}

class DienstagTest {
    boolean aktionAm(String zeitpunkt) {
        var uhr = Clock.fixed(Instant.parse(zeitpunkt), ZoneId.of("Europe/Berlin"));
        return new Aktionstag(uhr).istHeute();
    }

    @Test void amDienstag()       { assertTrue(aktionAm("2029-10-16T08:00:00Z")); }
    @Test void amMittwoch()       { assertFalse(aktionAm("2029-10-17T08:00:00Z")); }
    @Test void kurzVorMitternachtInLondonIstHierSchonMittwoch() {
        assertFalse(aktionAm("2029-10-16T22:30:00Z"));
    }
}
