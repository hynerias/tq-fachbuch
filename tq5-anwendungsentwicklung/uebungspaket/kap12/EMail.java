
record EMail(String adresse) {
    private static final Pattern FORM = Pattern.compile("[^@\\s]+@[^@\\s.]+(\\.[^@\\s.]+)+");
    EMail {
        adresse = adresse.strip();
        if (adresse.length() > 254 || !FORM.matcher(adresse).matches())
            throw new IllegalArgumentException("Keine gültige E-Mail-Adresse");
    }
}

void main() {
    for (String s : List.of(" kurz@kanzlei-albers.example ", "hansen@", "a@b")) {
        try {
            IO.println("ok: " + new EMail(s).adresse());
        } catch (IllegalArgumentException e) {
            IO.println("abgelehnt: '" + s + "'");
        }
    }
}
