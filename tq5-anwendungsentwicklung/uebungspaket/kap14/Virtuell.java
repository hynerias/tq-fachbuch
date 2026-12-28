
long dauer(ExecutorService pool) {
    long start = System.nanoTime();
    try (pool) {
        for (int i = 0; i < 1_000; i++)
            pool.submit(() -> { Thread.sleep(50); return null; });
    }                                       // close wartet auf alle
    return (System.nanoTime() - start) / 1_000_000;
}

void main() {
    long pool = dauer(Executors.newFixedThreadPool(20));
    long virtuell = dauer(Executors.newVirtualThreadPerTaskExecutor());
    IO.println("20 Threads im Pool: etwa " + Math.round(pool / 500.0) * 500 + " ms");
    IO.println("virtuelle Threads schneller: " + (virtuell < pool / 5));
}
