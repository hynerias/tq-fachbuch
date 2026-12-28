
// Fachlogik: kennt nur ihr eigenes Interface
interface ArtikelRepository { Optional<BigDecimal> preisVon(String name); }

class Preisdienst {
    private final ArtikelRepository artikel;
    Preisdienst(ArtikelRepository artikel) { this.artikel = artikel; }

    BigDecimal preis(String name, int menge) {
        BigDecimal einzel = artikel.preisVon(name)
            .orElseThrow(() -> new NoSuchElementException("Unbekannt: " + name));
        BigDecimal summe = einzel.multiply(BigDecimal.valueOf(menge));
        boolean dutzend = menge >= 12;               // Regel: ab 12 Stück 10 %
        return dutzend ? summe.multiply(new BigDecimal("0.90")).setScale(2) : summe;
    }
}

// Datenzugriff: hier eine Fassung im Speicher, später mit SQL
class SpeicherRepository implements ArtikelRepository {
    private final Map<String, BigDecimal> daten =
        Map.of("Franzbrötchen", new BigDecimal("2.40"),
               "Brötchen", new BigDecimal("0.45"));
    public Optional<BigDecimal> preisVon(String name) {
        return Optional.ofNullable(daten.get(name));
    }
}

// Darstellung: hier nur Textausgabe
void main() {
    var dienst = new Preisdienst(new SpeicherRepository());
    IO.println("1 Franzbrötchen:  " + dienst.preis("Franzbrötchen", 1) + " €");
    IO.println("12 Franzbrötchen: " + dienst.preis("Franzbrötchen", 12) + " €");
}
