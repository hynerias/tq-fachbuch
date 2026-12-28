import jakarta.persistence.*;
import java.time.*;
import java.util.*;
@Entity
class Kunde {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) Long nr;
    @Column(nullable = false, length = 80) String name;

    protected Kunde() { }                                // nur für JPA
    Kunde(String name) { this.name = name; }
    String name() { return name; }
}

@Entity
class Bestellung {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) Long nr;
    LocalDate abholung;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Kunde kunde;
    @OneToMany(mappedBy = "bestellung", cascade = CascadeType.ALL, orphanRemoval = true)
    List<Position> positionen = new ArrayList<>();
    @Version int version;                                // optimistisches Sperren

    protected Bestellung() { }
    Bestellung(Kunde kunde, LocalDate abholung) {
        this.kunde = kunde; this.abholung = abholung;
    }

    void nimmAuf(String artikel, int menge) {            // pflegt beide Seiten
        positionen.add(new Position(this, artikel, menge));
    }
}

@Entity
class Position {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE) Long nr;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) Bestellung bestellung;
    String artikel;
    int menge;

    protected Position() { }
    Position(Bestellung b, String artikel, int menge) {
        this.bestellung = b; this.artikel = artikel; this.menge = menge;
    }
}

class Orm {
    static EntityManagerFactory fabrik() {
        return new org.hibernate.jpa.HibernatePersistenceConfiguration("tresen")
            .managedClasses(Kunde.class, Bestellung.class, Position.class)
            .jdbcUrl("jdbc:h2:mem:orm" + System.nanoTime() + ";DB_CLOSE_DELAY=-1")
            .property("hibernate.hbm2ddl.auto", "create").property("hibernate.generate_statistics", "true")
            .property("hibernate.jdbc.batch_size", "50").createEntityManagerFactory();
    }
    public static void main(String[] args) {
        try (var emf = fabrik()) {
            Long nr = emf.callInTransaction(em -> {
                var kurz = new Kunde("Kurz");
                em.persist(kurz);
                var b = new Bestellung(kurz, LocalDate.of(2029, 9, 8));
                b.nimmAuf("Butterkuchen", 12);
                b.nimmAuf("Zopf", 1);
                em.persist(b);                           // Positionen folgen per Cascade
                return b.nr;
            });

            emf.runInTransaction(em -> {
                var a = em.find(Bestellung.class, nr);
                var b = em.find(Bestellung.class, nr);
                IO.println("dasselbe Objekt: " + (a == b));
                a.abholung = a.abholung.plusDays(1);     // kein save nötig
            });

            emf.runInTransaction(em -> {
                var b = em.find(Bestellung.class, nr);
                IO.println(b.abholung + ", Version " + b.version + ", "
                    + b.positionen.size() + " Positionen");
            });
        }
    }
}
