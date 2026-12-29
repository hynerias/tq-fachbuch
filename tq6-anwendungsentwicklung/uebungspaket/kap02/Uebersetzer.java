import java.time.LocalDate;
import java.util.*;

// Kontext Verkauf: was der Kunde gesagt hat
record Position(String artikel, int stueck) {}
record Bestellung(String nummer, LocalDate abholtag, List<Position> positionen) {}

// Kontext Backstube: was in den Ofen kommt. Kein Name, keine Adresse, kein Preis.
record Backauftrag(LocalDate backtag, String rezept, int bleche) {}

class Uebersetzer {
    static final Map<String, Integer> STUECK_JE_BLECH =
            Map.of("Butterkuchen", 24, "Franzbrötchen", 20);

    static List<Backauftrag> plane(LocalDate tag, List<Bestellung> bestellungen) {
        var summen = new TreeMap<String, Integer>();
        for (var b : bestellungen)
            if (b.abholtag().equals(tag))
                for (var p : b.positionen())
                    summen.merge(p.artikel(), p.stueck(), Integer::sum);

        return summen.entrySet().stream()
                .map(e -> new Backauftrag(tag, e.getKey(),
                        Math.ceilDiv(e.getValue(), STUECK_JE_BLECH.get(e.getKey()))))
                .toList();
    }

    public static void main(String[] args) {
        var sa = LocalDate.of(2030, 4, 13);
        var l = new ArrayList<Bestellung>();
        int n = 1;
        for (int s : new int[]{10, 14, 8, 16, 12})
            l.add(new Bestellung("B" + n++, sa, List.of(new Position("Butterkuchen", s))));
        l.add(new Bestellung("B6", sa, List.of(new Position("Franzbrötchen", 20))));
        l.add(new Bestellung("B7", sa.plusDays(1), List.of(new Position("Butterkuchen", 48))));
        plane(sa, l).forEach(System.out::println);
    }
}
