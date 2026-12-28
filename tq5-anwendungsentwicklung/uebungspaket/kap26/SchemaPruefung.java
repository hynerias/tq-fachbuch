import com.networknt.schema.*;
void main() throws IOException {
    var register = SchemaRegistry.withDefaultDialect(SpecificationVersion.DRAFT_2020_12);
    var schema = register.getSchema(Files.readString(Path.of("position.schema.json")));
    for (String s : List.of("{\"artikel\": \"Zopf\", \"menge\": 2}",
                            "{\"artikel\": \"Zopf\", \"menge\": 0}",
                            "{\"artikel\": \"\", \"mege\": 3}")) {
        var fehler = schema.validate(s, InputFormat.JSON);
        IO.println(fehler.isEmpty() ? "gültig" : "ungültig, " + fehler.size() + " Fehler");
        fehler.forEach(f -> IO.println("  " + f));
    }
}
