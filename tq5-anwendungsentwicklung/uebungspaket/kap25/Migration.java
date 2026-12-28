import org.flywaydb.core.*;
void main() {
    var flyway = Flyway.configure()
        .dataSource("jdbc:h2:mem:mig;DB_CLOSE_DELAY=-1", "", "")
        .locations("filesystem:.").load();
    IO.println("ausgeführt: " + flyway.migrate().migrationsExecuted);
    IO.println("zweiter Lauf: " + flyway.migrate().migrationsExecuted);
    IO.println("Stand: " + flyway.info().current().getVersion());
}
