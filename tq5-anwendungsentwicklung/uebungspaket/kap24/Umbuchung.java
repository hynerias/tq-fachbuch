import java.sql.*;
interface Arbeit<T> { T tun(Connection c) throws SQLException; }

<T> T inTransaktion(Connection c, Arbeit<T> arbeit) throws SQLException {
    c.setAutoCommit(false);
    try {
        T ergebnis = arbeit.tun(c);
        c.commit();
        return ergebnis;
    } catch (SQLException | RuntimeException e) {
        c.rollback();
        throw e;
    } finally {
        c.setAutoCommit(true);                           // sauber zurück in den Pool
    }
}

void bewege(Connection c, String filiale, int menge) throws SQLException {
    String sql = """
        UPDATE bestand SET stueck = stueck + ?
        WHERE filiale = ? AND stueck + ? >= 0""";
    try (var p = c.prepareStatement(sql)) {
        p.setInt(1, menge); p.setString(2, filiale); p.setInt(3, menge);
        if (p.executeUpdate() != 1) throw new IllegalStateException("zu wenig in " + filiale);
    }
}

void main() throws SQLException {
    try (var c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
        s.execute("CREATE TABLE bestand (filiale VARCHAR(20) PRIMARY KEY, stueck INT)");
        s.execute("INSERT INTO bestand VALUES ('Jork', 5), ('Stade', 20)");
        for (int menge : new int[] {8, 30}) {
            try {
                inTransaktion(c, x -> { bewege(x, "Jork", menge); bewege(x, "Stade", -menge);
                                        return null; });
                IO.println(menge + " umgebucht");
            } catch (IllegalStateException e) {
                IO.println(menge + " abgelehnt: " + e.getMessage());
            }
        }
        try (var r = s.executeQuery("SELECT * FROM bestand ORDER BY filiale")) {
            while (r.next()) IO.println(r.getString("filiale") + " " + r.getInt("stueck"));
        }
    }
}
