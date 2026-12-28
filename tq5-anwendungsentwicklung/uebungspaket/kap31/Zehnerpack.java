
/// Berechnet den Preis für Brötchen nach der Dienstagsaktion.
///
/// Ab sieben Stück wird ein Zehnerpack berechnet, weil er günstiger ist.
/// Entscheidung von Herrn Hansen, siehe ADR 7.
///
/// @param menge Anzahl der Brötchen, mindestens 1
/// @return Preis in Cent
/// @throws IllegalArgumentException wenn `menge` kleiner als 1 ist
int preis(int menge) {
    if (menge < 1) throw new IllegalArgumentException("Menge muss mindestens 1 sein");
    return menge / 10 * 300 + Math.min(menge % 10 * 45, 300);
}

void main() {
    IO.println(preis(7) + " Cent, Java " + Runtime.version().feature());
}
