import ch.qos.logback.classic.*;
import ch.qos.logback.classic.encoder.*;
import ch.qos.logback.core.*;
import org.slf4j.*;
static final org.slf4j.Logger LOG = LoggerFactory.getLogger("tresen.Bestellung");

void main() {
    einrichten("%-5level [%X{kasse} %X{vorgang}] %logger{0} - %msg%n%ex{0}");
    MDC.put("kasse", "Jork-1");
    MDC.put("vorgang", "a7f3");
    try {
        LOG.info("Bestellung {} mit {} Positionen angenommen", 5010, 3);
        LOG.debug("Rohdaten: {}", "wird bei INFO nicht geschrieben");
        try {
            throw new IOException("Netz weg");
        } catch (IOException e) {
            LOG.error("Bestellung {} nicht übertragen", 5010, e);
        }
    } finally {
        MDC.clear();
    }
}
void einrichten(String muster) {
    var c = (LoggerContext) LoggerFactory.getILoggerFactory(); c.reset();
    var en = new PatternLayoutEncoder(); en.setContext(c); en.setPattern(muster); en.start();
    var a = new ConsoleAppender<ch.qos.logback.classic.spi.ILoggingEvent>(); a.setContext(c); a.setEncoder(en); a.start();
    var r = c.getLogger("ROOT"); r.setLevel(Level.INFO); r.addAppender(a);
}
