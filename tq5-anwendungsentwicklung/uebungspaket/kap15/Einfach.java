
String hole(String was, int ms) throws InterruptedException {
    Thread.sleep(ms);
    return was;
}

void main() throws Exception {
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        List<Future<String>> alle = pool.invokeAll(List.of(
            () -> hole("Preise", 80),
            () -> hole("Bestellungen", 120),
            () -> hole("Meldungen", 50)));
        for (var f : alle) IO.println(f.get() + " da");
    }
}
