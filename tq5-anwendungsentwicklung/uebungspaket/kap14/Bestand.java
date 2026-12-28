
class Bestand {
    private final Lock sperre = new ReentrantLock();
    private int stueck;
    Bestand(int stueck) { this.stueck = stueck; }

    boolean entnehmen(int menge) {
        sperre.lock();
        try {
            if (stueck < menge) return false;
            stueck -= menge;
            return true;
        } finally {
            sperre.unlock();
        }
    }
}

void main() throws Exception {
    var butterkuchen = new Bestand(1);
    try (var kassen = Executors.newFixedThreadPool(2)) {
        var eins = kassen.submit(() -> butterkuchen.entnehmen(1));
        var zwei = kassen.submit(() -> butterkuchen.entnehmen(1));
        IO.println("Genau einer verkauft: " + (eins.get() ^ zwei.get()));
    }
}
