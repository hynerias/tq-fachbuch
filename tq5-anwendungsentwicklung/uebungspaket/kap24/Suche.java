import java.sql.*;
Connection verbinden() throws SQLException {
    var c = DriverManager.getConnection("jdbc:h2:mem:tresen;DB_CLOSE_DELAY=-1");
    try (var s = c.createStatement()) {
        s.execute("""
            CREATE TABLE IF NOT EXISTS kunde (
                nr INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                name VARCHAR(80) NOT NULL,
                telefon VARCHAR(30))""");
    }
    return c;
}

int unsicher(Connection c, String name) throws SQLException {
    try (var s = c.createStatement();
         var r = s.executeQuery("SELECT * FROM kunde WHERE name = '" + name + "'")) {
        int n = 0;
        while (r.next()) n++;
        return n;
    }
}

int sicher(Connection c, String name) throws SQLException {
    try (var p = c.prepareStatement("SELECT nr, name FROM kunde WHERE name = ?")) {
        p.setString(1, name);                            // Zählung beginnt bei 1
        try (var r = p.executeQuery()) {
            int n = 0;
            while (r.next()) n++;
            return n;
        }
    }
}

void main() throws SQLException {
    try (var c = verbinden(); var s = c.createStatement()) {
        s.execute("INSERT INTO kunde (name) VALUES ('Kurz'), ('Albers'), ('O''Brien')");
        String angriff = "' OR '1'='1";
        IO.println("unsicher: " + unsicher(c, angriff) + " Treffer");
        IO.println("sicher:   " + sicher(c, angriff) + " Treffer");
        IO.println("O'Brien:  " + sicher(c, "O'Brien") + " Treffer");
    }
}
