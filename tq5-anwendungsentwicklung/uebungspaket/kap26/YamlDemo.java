import tools.jackson.databind.*;
import tools.jackson.dataformat.yaml.*;
void main() {
    var yaml = YAMLMapper.builder().build();
    JsonNode n = yaml.readTree("""
        land: no
        version: 1.10
        version_text: "1.10"
        filialen: [Buxtehude, Jork, Stade]   # ohne Kommentar geht es auch
        """);
    var land = n.get("land");
    IO.println("Land: " + land.asString() + " (" + land.getNodeType() + ")");
    IO.println("Version: " + n.get("version") + " und " + n.get("version_text"));
    IO.println("Filialen: " + n.get("filialen").size());
}
