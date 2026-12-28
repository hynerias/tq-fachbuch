import java.lang.management.*;
void main() throws InterruptedException {
    Object stade = new Object(), jork = new Object();
    var beideHalten = new CountDownLatch(2);
    umbuchen("A", stade, jork, beideHalten);
    umbuchen("B", jork, stade, beideHalten);
    Thread.sleep(300);

    ThreadMXBean blick = ManagementFactory.getThreadMXBean();
    for (ThreadInfo t : blick.getThreadInfo(blick.findDeadlockedThreads()))
        IO.println(t.getThreadName() + " wartet auf Sperre von " + t.getLockOwnerName());
}

void umbuchen(String name, Object erst, Object dann, CountDownLatch beide) {
    Thread.ofPlatform().daemon().name("Umbuchung " + name).start(() -> {
        synchronized (erst) {
            beide.countDown();
            try { beide.await(); } catch (InterruptedException e) { return; }
            synchronized (dann) { IO.println(name + " fertig"); }
        }
    });
}
