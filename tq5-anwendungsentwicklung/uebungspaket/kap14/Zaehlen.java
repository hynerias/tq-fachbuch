
class Unsicher { int wert; void hoch() { wert++; } }
class Gesperrt { private int wert; synchronized void hoch() { wert++; }
                 synchronized int wert() { return wert; } }

void doppelt(Runnable r) throws InterruptedException {
    Runnable viele = () -> { for (int i = 0; i < 500_000; i++) r.run(); };
    Thread a = Thread.ofPlatform().start(viele), b = Thread.ofPlatform().start(viele);
    a.join(); b.join();
}

void main() throws InterruptedException {
    var u = new Unsicher();  doppelt(u::hoch);
    var g = new Gesperrt();  doppelt(g::hoch);
    var at = new AtomicInteger();  doppelt(at::incrementAndGet);
    IO.println("ohne Schutz:   " + (u.wert == 1_000_000 ? "Glück gehabt" : "zu wenig"));
    IO.println("synchronized:  " + g.wert());
    IO.println("AtomicInteger: " + at.get());
}
