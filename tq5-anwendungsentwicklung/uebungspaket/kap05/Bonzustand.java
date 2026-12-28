
enum Zustand {
    OFFEN, IN_ZAHLUNG, BEZAHLT, STORNIERT, VERWORFEN;

    boolean darfNach(Zustand ziel) {
        return switch (this) {
            case OFFEN      -> ziel == IN_ZAHLUNG || ziel == VERWORFEN;
            case IN_ZAHLUNG -> ziel == BEZAHLT || ziel == OFFEN;
            case BEZAHLT    -> ziel == STORNIERT;
            case STORNIERT, VERWORFEN -> false;
        };
    }
}

class Bon {
    private Zustand zustand = Zustand.OFFEN;

    void wechsle(Zustand ziel) {
        if (!zustand.darfNach(ziel)) {
            throw new IllegalStateException(zustand + " -> " + ziel + " verboten");
        }
        IO.println(zustand + " -> " + ziel);
        zustand = ziel;
    }
}

void main() {
    var bon = new Bon();
    bon.wechsle(Zustand.IN_ZAHLUNG);
    bon.wechsle(Zustand.OFFEN);         // Karte zu früh gezogen
    bon.wechsle(Zustand.IN_ZAHLUNG);
    bon.wechsle(Zustand.BEZAHLT);
    try {
        bon.wechsle(Zustand.OFFEN);     // nachträglich ändern?
    } catch (IllegalStateException e) {
        IO.println("Abgelehnt: " + e.getMessage());
    }
}
