import java.time.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.params.*;
import org.junit.jupiter.params.provider.*;
import static org.junit.jupiter.api.Assertions.*;
record Zeitraum(LocalDateTime von, LocalDateTime bis) {
    Zeitraum {
        if (!von.isBefore(bis))
            throw new IllegalArgumentException("Ende muss nach Beginn liegen");
    }
    boolean ueberlappt(Zeitraum z) { return von.isBefore(z.bis) && z.von.isBefore(bis); }
}

record Ausleihe(int boot, Zeitraum zeit) { }

class Verleih {
    private final List<Ausleihe> ausleihen = new ArrayList<>();

    synchronized boolean ausleihen(int boot, Zeitraum zeit) {
        boolean belegt = ausleihen.stream()
            .anyMatch(a -> a.boot() == boot && a.zeit().ueberlappt(zeit));
        return !belegt && ausleihen.add(new Ausleihe(boot, zeit));
    }

    static int gebuehrInCent(int minuten) {
        if (minuten < 1) throw new IllegalArgumentException("Dauer muss positiv sein");
        int halbeStunden = (minuten + 29) / 30;
        return Math.min(halbeStunden * 450, 2500);
    }
}

class VerleihTest {
    Zeitraum zeit(int von, int bis) {
        var tag = LocalDate.of(2030, 5, 1);
        return new Zeitraum(tag.atTime(von, 0), tag.atTime(bis, 0));
    }

    @ParameterizedTest
    @CsvSource({"1,450", "30,450", "31,900", "150,2250", "151,2500", "480,2500"})
    void gebuehrJeAngefangeneHalbeStunde(int minuten, int cent) {
        assertEquals(cent, Verleih.gebuehrInCent(minuten));
    }

    @Test
    void dasselbeBootNurEinmal() {
        var verleih = new Verleih();
        assertTrue(verleih.ausleihen(7, zeit(10, 12)));
        assertFalse(verleih.ausleihen(7, zeit(11, 13)));  // überschneidet sich
        assertTrue(verleih.ausleihen(7, zeit(12, 13)));   // direkt danach
        assertTrue(verleih.ausleihen(8, zeit(11, 13)));   // anderes Boot
    }
}
