import com.password4j.*;
import com.password4j.types.*;
static final Argon2Function ARGON = Argon2Function.getInstance(
    19 * 1024, 2, 1, 32, Argon2.ID);                     // KiB, Durchläufe, Threads, Länge
static final String PEPPER = "aus-dem-geheimnisspeicher";

String hash(String passwort) {
    return Password.hash(passwort).addRandomSalt(16).addPepper(PEPPER)
                   .with(ARGON).getResult();
}

boolean stimmt(String passwort, String hash) {
    return Password.check(passwort, hash).addPepper(PEPPER).with(ARGON);
}

void main() {
    String a = hash("Struppi1!"), b = hash("Struppi1!");
    IO.println(a.substring(0, 32) + "…");
    IO.println("gleiches Passwort, gleicher Hash: " + a.equals(b));
    IO.println("richtig: " + stimmt("Struppi1!", a) + ", falsch: " + stimmt("butter", a));
}
