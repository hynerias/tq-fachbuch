import io.github.resilience4j.circuitbreaker.*;
import io.github.resilience4j.core.*;
import io.github.resilience4j.retry.*;
import java.time.*;
int aufrufe = 0;

String wackligerDienst() throws IOException {
    aufrufe++;
    if (aufrufe == 3) return "angekommen";
    throw new IOException("Status 503");
}

void main() throws Exception {
    var retry = Retry.of("zentrale", RetryConfig.custom().maxAttempts(4)
        .intervalFunction(IntervalFunction.ofExponentialRandomBackoff(20, 2.0, 0.5))
        .retryExceptions(IOException.class).build());
    IO.println(retry.executeCallable(this::wackligerDienst) + " beim " + aufrufe + ". Versuch");

    var sicherung = CircuitBreaker.of("wetter", CircuitBreakerConfig.custom()
        .slidingWindowSize(4).minimumNumberOfCalls(4).failureRateThreshold(50)
        .waitDurationInOpenState(Duration.ofSeconds(30)).build());
    for (int i = 1; i <= 6; i++) {
        try {
            sicherung.executeCallable(() -> { throw new IOException("Frist abgelaufen"); });
        } catch (CallNotPermittedException e) {
            IO.println(i + ": gar nicht erst gefragt");
        } catch (IOException e) {
            IO.println(i + ": " + e.getMessage() + ", " + sicherung.getState());
        }
    }
}
