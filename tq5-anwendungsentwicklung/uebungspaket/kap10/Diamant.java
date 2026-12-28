
interface Druckbar {
    default String kopf() { return "Bäckerei Hansen"; }
}
interface Versendbar {
    default String kopf() { return "Von: tresen@baeckerei-hansen.example"; }
    static boolean gueltig(String an) { return an.contains("@"); }
}

class Bon implements Druckbar, Versendbar {
    @Override public String kopf() {                  // ohne sie: Compilerfehler
        return Druckbar.super.kopf() + " | " + Versendbar.super.kopf();
    }
}

void main() {
    IO.println(new Bon().kopf());
    IO.println(Versendbar.gueltig("frau.kurz"));
}
