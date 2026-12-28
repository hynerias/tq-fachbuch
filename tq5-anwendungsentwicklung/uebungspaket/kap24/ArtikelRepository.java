import java.sql.*;
record Artikel(int nr, String name, BigDecimal preis) { }

class ArtikelRepository {
    private final Connection c;
    ArtikelRepository(Connection c) { this.c = c; }

    Optional<Artikel> finde(int nr) throws SQLException {
        try (var p = c.prepareStatement("SELECT nr, name, preis FROM artikel WHERE nr = ?")) {
            p.setInt(1, nr);
            try (var r = p.executeQuery()) {
                return r.next() ? Optional.of(lies(r)) : Optional.empty();
            }
        }
    }

    int speichereAlle(List<Artikel> alle) throws SQLException {
        try (var p = c.prepareStatement("INSERT INTO artikel VALUES (?, ?, ?)")) {
            for (Artikel a : alle) {
                p.setInt(1, a.nr()); p.setString(2, a.name()); p.setBigDecimal(3, a.preis());
                p.addBatch();                            // sammeln …
            }
            return p.executeBatch().length;              // … und zusammen schicken
        }
    }

    private Artikel lies(ResultSet r) throws SQLException {
        return new Artikel(r.getInt("nr"), r.getString("name"), r.getBigDecimal("preis"));
    }
}

void main() throws SQLException {
    try (var c = DriverManager.getConnection("jdbc:h2:mem:"); var s = c.createStatement()) {
        s.execute("""
            CREATE TABLE artikel (nr INT PRIMARY KEY, name VARCHAR(80),
                                  preis DECIMAL(8,2))""");
        var repo = new ArtikelRepository(c);
        IO.println(repo.speichereAlle(List.of(
            new Artikel(1, "Brötchen", new BigDecimal("0.45")),
            new Artikel(2, "Franzbrötchen", new BigDecimal("2.40")))) + " gespeichert");
        IO.println(repo.finde(2));
        IO.println(repo.finde(99));
    }
}
