
<T> T lade(String was, int ms, T ergebnis) {
    try { Thread.sleep(ms); }
    catch (InterruptedException e) { throw new CancellationException(was); }
    return ergebnis;
}

void main() {
    long start = System.nanoTime();
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        var preise = CompletableFuture.supplyAsync(() -> lade("Preise", 800, 2300), pool);
        var bestellungen = CompletableFuture
            .supplyAsync(() -> lade("Bestellungen", 1200, List.of(5010, 5011, 5014)), pool)
            .thenApply(List::size);
        var meldungen = CompletableFuture.supplyAsync(() -> lade("Meldungen", 500, 2), pool);

        String text = preise.thenCombine(bestellungen,
                (p, b) -> p + " Preise, " + b + " Bestellungen")
            .thenCombine(meldungen, (t, m) -> t + ", " + m + " Meldungen")
            .join();
        IO.println(text);
    }
    long ms = (System.nanoTime() - start) / 1_000_000;
    IO.println("unter 1.500 ms: " + (ms < 1_500));
}
