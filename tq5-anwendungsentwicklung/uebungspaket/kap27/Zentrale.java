import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
import java.time.*;
import tools.jackson.databind.json.*;
record Bestellung(String kunde, String artikel, int menge) { }

class Zentrale {
    private final HttpClient http = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(2)).build();       // Frist für den Aufbau
    private final JsonMapper mapper = new JsonMapper();
    private final URI basis;
    Zentrale(URI basis) { this.basis = basis; }

    String sende(Bestellung b, String schluessel) throws IOException, InterruptedException {
        var anfrage = HttpRequest.newBuilder(basis.resolve("/bestellungen"))
            .timeout(Duration.ofSeconds(5))                   // Frist für die Antwort
            .header("Content-Type", "application/json")
            .header("Idempotency-Key", schluessel)
            .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(b)))
            .build();
        var antwort = http.send(anfrage, HttpResponse.BodyHandlers.ofString());
        return switch (antwort.statusCode()) {
            case 200, 201 -> antwort.body();
            case 400, 422 -> throw new IllegalArgumentException(antwort.body());
            default -> throw new IOException("Status " + antwort.statusCode());
        };
    }
}

URI starteTestdienst() throws IOException {
    var bekannt = new java.util.concurrent.ConcurrentHashMap<String, String>();
    var nr = new java.util.concurrent.atomic.AtomicInteger(5020);
    var s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
    s.createContext("/bestellungen", x -> {
        String text = new String(x.getRequestBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
        String key = x.getRequestHeaders().getFirst("Idempotency-Key");
        boolean neu = !bekannt.containsKey(key);
        boolean falsch = text.contains("\"menge\":0");
        String a = falsch ? "menge muss mindestens 1 sein" : bekannt.computeIfAbsent(key, k -> "Bestellung " + nr.incrementAndGet());
        byte[] b = a.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        x.sendResponseHeaders(falsch ? 422 : neu ? 201 : 200, b.length); x.getResponseBody().write(b); x.close();
    });
    s.setExecutor(r -> Thread.ofPlatform().daemon().start(r));
    s.start(); var u = URI.create("http://127.0.0.1:" + s.getAddress().getPort());
    Thread.ofPlatform().daemon().start(() -> { try { Thread.sleep(3000); } catch (InterruptedException e) { } s.stop(0); });
    return u;
}
void main() throws Exception {
    var zentrale = new Zentrale(starteTestdienst());          // kleiner Server zum Üben
    var b = new Bestellung("Campingplatz", "Franzbrötchen", 12);
    String schluessel = UUID.randomUUID().toString();
    IO.println("1. Versuch: " + zentrale.sende(b, schluessel));
    IO.println("2. Versuch: " + zentrale.sende(b, schluessel));    // dieselbe Bestellung
    try {
        zentrale.sende(new Bestellung("Jork", "Zopf", 0), UUID.randomUUID().toString());
    } catch (IllegalArgumentException e) {
        IO.println("abgelehnt: " + e.getMessage());
    }
}
