import java.util.*;
import org.junit.jupiter.api.*;
import org.mockito.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
record Kunde(int nr, String name, String mail) { }
interface Kunden { Optional<Kunde> finde(int nr); }
interface Post { void sende(String an, String text); }

class Abholdienst {
    private final Kunden kunden; private final Post post;
    Abholdienst(Kunden kunden, Post post) { this.kunden = kunden; this.post = post; }

    boolean fertigMelden(int kundeNr, int bestellung) {
        return kunden.finde(kundeNr).map(k -> {
            post.sende(k.mail(), "Moin " + k.name() + ", Bestellung " + bestellung
                               + " ist fertig.");
            return true;
        }).orElse(false);
    }
}

class AbholdienstTest {
    static final Kunde KURZ = new Kunde(7, "Kurz", "kurz@example.com");
    private final Kunden kunden = mock(Kunden.class);
    private final Post post = mock(Post.class);
    private final Abholdienst dienst = new Abholdienst(kunden, post);

    @Test void bekannterKundeBekommtEineMail() {
        when(kunden.finde(7)).thenReturn(Optional.of(KURZ));

        assertTrue(dienst.fertigMelden(7, 5010));

        var text = ArgumentCaptor.forClass(String.class);        // fängt den Wert ein
        verify(post).sende(eq("kurz@example.com"), text.capture());
        assertTrue(text.getValue().contains("5010"));
    }

    @Test void unbekannterKundeBekommtKeine() {
        assertFalse(dienst.fertigMelden(99, 5010));       // Mock liefert Optional.empty
        verifyNoInteractions(post);
    }

    @Test void postIstGestoert() {
        when(kunden.finde(7)).thenReturn(Optional.of(KURZ));
        doThrow(new IllegalStateException("Postfach voll")).when(post).sende(any(), any());
        assertThrows(IllegalStateException.class, () -> dienst.fertigMelden(7, 5010));
    }
}
