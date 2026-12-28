import com.zaxxer.hikari.*;
import java.sql.*;
void main() throws Exception {
    var k = new HikariConfig();
    k.setJdbcUrl("jdbc:h2:mem:pool;DB_CLOSE_DELAY=-1");
    k.setMaximumPoolSize(2);
    k.setConnectionTimeout(300);                         // höchstens 0,3 s warten
    k.setPoolName("tresen");
    try (var pool = new HikariDataSource(k)) {
        try (var a = pool.getConnection()) { IO.println("geliehen: " + a.isValid(1)); }

        var a = pool.getConnection();
        var b = pool.getConnection();                    // beide vergessen zu schließen
        try (var c = pool.getConnection()) {
            IO.println("nie erreicht");
        } catch (SQLException e) {
            IO.println("Pool leer: " + e.getClass().getSimpleName());
        }
    }
}
