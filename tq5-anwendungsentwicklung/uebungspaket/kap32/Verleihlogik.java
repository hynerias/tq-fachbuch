import java.time.*;
import java.util.*;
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
