
class Aktion {
    private static final int EINZEL = 45;                // Cent
    private static final int ZEHNER = 300;

    static int preis(int menge) {
        if (menge < 1) throw new IllegalArgumentException("Menge muss mindestens 1 sein");
        return menge / 10 * ZEHNER + menge % 10 * EINZEL;
    }
}
