
double helligkeit(String hex) {
    double[] anteil = {0.2126, 0.7152, 0.0722};
    double summe = 0;
    for (int i = 0; i < 3; i++) {
        double c = Integer.parseInt(hex.substring(1 + 2 * i, 3 + 2 * i), 16) / 255.0;
        summe += anteil[i] * (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
    }
    return summe;
}

double kontrast(String a, String b) {
    double x = helligkeit(a), y = helligkeit(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

void main() {
    String[][] paare = { {"#FFFFFF", "#11365F"}, {"#10151A", "#8AB4E8"},
                         {"#1E1E1E", "#FFFDF8"}, {"#AAAAAA", "#FFFFFF"} };
    for (var p : paare) {
        double k = kontrast(p[0], p[1]);
        IO.println(String.format("%s auf %s: %.1f zu 1, %s", p[0], p[1], k,
                                 k >= 4.5 ? "gut" : "zu schwach"));
    }
}
