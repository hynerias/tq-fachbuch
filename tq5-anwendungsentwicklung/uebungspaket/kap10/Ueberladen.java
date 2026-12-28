
class Zahlung { String art() { return "Zahlung"; } }
class Karte extends Zahlung { @Override String art() { return "Karte"; } }

String drucke(Zahlung z) { return "drucke(Zahlung) mit " + z.art(); }
String drucke(Karte k)   { return "drucke(Karte) mit " + k.art(); }

void main() {
    Zahlung z = new Karte();
    IO.println(drucke(z));                   // Überladen: Typ der Variablen
    if (z instanceof Karte k) IO.println(drucke(k));
}
