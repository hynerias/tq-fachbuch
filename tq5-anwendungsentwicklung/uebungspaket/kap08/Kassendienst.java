
interface Druckt { void drucke(String text); }
interface Speichert { void speichere(int nummer, BigDecimal summe); }

class Steuerrechner {
    BigDecimal anteil(BigDecimal brutto, int satz) {   // enthaltene Steuer
        return brutto.multiply(BigDecimal.valueOf(satz))
            .divide(BigDecimal.valueOf(100 + satz), 2, RoundingMode.HALF_UP);
    }
}

class Kassendienst {
    private final Druckt drucker;
    private final Speichert ablage;
    private final Steuerrechner steuer = new Steuerrechner();
    private int nummer = 4710;
    Kassendienst(Druckt drucker, Speichert ablage) {
        this.drucker = drucker;
        this.ablage = ablage;
    }

    void schliesseAb(BigDecimal summe) {
        nummer++;
        ablage.speichere(nummer, summe);
        drucker.drucke("Bon " + nummer + ": " + summe + " €, darin 7 % MwSt: "
                + steuer.anteil(summe, 7) + " €");
    }
}

void main() {
    var gespeichert = new ArrayList<Integer>();
    var dienst = new Kassendienst(
            text -> IO.println(text), (nr, summe) -> gespeichert.add(nr));
    dienst.schliesseAb(new BigDecimal("28.80"));
    IO.println("Gespeichert: " + gespeichert);
}
