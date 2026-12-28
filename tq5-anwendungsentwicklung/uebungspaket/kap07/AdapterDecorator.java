
// Fremde Bibliothek, nicht änderbar: Cent als int, Ergebnis als Zahl
class ZapLeser { int zap(int cent) { return cent <= 5000 ? 0 : 51; } }

interface Kartenleser { boolean zahle(BigDecimal betrag); }

// Adapter: übersetzt Form und Bedeutung
class ZapAdapter implements Kartenleser {
    private final ZapLeser fremd = new ZapLeser();
    public boolean zahle(BigDecimal betrag) {
        return fremd.zap(betrag.movePointRight(2).intValueExact()) == 0;
    }
}

// Decorator: gleiche Form, zusätzliches Verhalten
class MitProtokoll implements Kartenleser {
    private final Kartenleser innen;
    MitProtokoll(Kartenleser innen) { this.innen = innen; }
    public boolean zahle(BigDecimal betrag) {
        boolean ok = innen.zahle(betrag);
        IO.println("Protokoll: " + betrag + " € -> " + (ok ? "ok" : "abgelehnt"));
        return ok;
    }
}

void main() {
    Kartenleser leser = new MitProtokoll(new ZapAdapter());
    leser.zahle(new BigDecimal("4.80"));
    leser.zahle(new BigDecimal("84.00"));
}
