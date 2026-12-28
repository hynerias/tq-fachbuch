
String wetter(int ms) {
    try { Thread.sleep(ms); } catch (InterruptedException e) { return "abgebrochen"; }
    if (ms == 1) throw new IllegalStateException("Dienst sagt nein");
    return "Regen";
}

void main() {
    for (int ms : new int[] {20, 5_000, 1}) {
        String ergebnis = CompletableFuture.supplyAsync(() -> wetter(ms))
            .orTimeout(300, TimeUnit.MILLISECONDS)
            .thenApply(w -> "Wetter: " + w)
            .exceptionally(f -> {
                Throwable grund = f instanceof CompletionException && f.getCause() != null
                    ? f.getCause() : f;
                return "Wetter unbekannt (" + grund.getClass().getSimpleName() + ")";
            })
            .join();
        IO.println(ergebnis);
    }
}
