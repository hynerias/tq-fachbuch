import java.util.ResourceBundle.Control;
void main() {
    var tag = Date.from(Instant.parse("2029-09-01T10:00:00Z"));
    for (Locale l : List.of(Locale.GERMANY, Locale.UK, Locale.of("nds", "DE"))) {
        var texte = ResourceBundle.getBundle("texte", l,
            Control.getNoFallbackControl(Control.FORMAT_DEFAULT));
        String betrag = NumberFormat.getCurrencyInstance(l).format(1234.5);
        IO.println(l.getDisplayLanguage() + ": " + texte.getString("bestellen"));
        IO.println("  " + new MessageFormat(texte.getString("korb"), l)
                              .format(new Object[] {3, betrag}));
        IO.println("  " + new MessageFormat(texte.getString("abholung"), l)
                              .format(new Object[] {tag}));
    }
}
