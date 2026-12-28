
String html(String text) {
    var aus = new StringBuilder();
    for (char c : text.toCharArray()) {
        switch (c) {
            case '<' -> aus.append("&lt;");
            case '>' -> aus.append("&gt;");
            case '&' -> aus.append("&amp;");
            case '"' -> aus.append("&quot;");
            case '\'' -> aus.append("&#39;");
            default -> aus.append(c);
        }
    }
    return aus.toString();
}

void main() {
    String notiz = "Torte für <script>klau()</script> & O'Brien";
    IO.println("<p>" + html(notiz) + "</p>");
}
