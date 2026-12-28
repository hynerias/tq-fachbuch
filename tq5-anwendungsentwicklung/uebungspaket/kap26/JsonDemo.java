import com.fasterxml.jackson.annotation.*;
import tools.jackson.core.*;
import tools.jackson.databind.*;
import tools.jackson.databind.json.*;
record Position(String artikel, int menge, BigDecimal preis) { }
record Bestellung(int nummer, LocalDate abholung, List<Position> positionen,
                  @JsonInclude(JsonInclude.Include.NON_NULL) String notiz) { }

void main() {
    var mapper = JsonMapper.builder().enable(SerializationFeature.INDENT_OUTPUT).build();
    var b = new Bestellung(5010, LocalDate.of(2029, 9, 22),
        List.of(new Position("Butterkuchen", 12, new BigDecimal("2.80"))), null);
    String json = mapper.writeValueAsString(b);
    IO.println(json);
    IO.println("gleich: " + mapper.readValue(json, Bestellung.class).equals(b));

    String fremd = """
        {"nummer": 5011, "abholung": "2029-09-22", "positionen": [], "rabatt": 100}""";
    IO.println(mapper.readValue(fremd, Bestellung.class));

    var streng = JsonMapper.builder()
        .enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES).build();
    for (String s : List.of(fremd, "{\"nummer\": 5012, }", "{\"nummer\": \"viele\"}")) {
        try { streng.readValue(s, Bestellung.class); }
        catch (JacksonException e) {
            IO.println("abgelehnt: " + e.getClass().getSimpleName());
        }
    }
}
