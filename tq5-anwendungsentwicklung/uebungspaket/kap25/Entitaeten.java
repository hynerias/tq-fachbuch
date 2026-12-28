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
