
class Bon {
    int positionen = 0;
}

void main() {
    Bon a = new Bon();
    Bon b = a;                 // kein zweiter Bon, nur ein zweiter Name
    b.positionen = 3;
    IO.println("a hat " + a.positionen + " Positionen");
    IO.println("a == b: " + (a == b));
    IO.println("a == neuer Bon: " + (a == new Bon()));
}
