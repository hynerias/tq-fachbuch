import javax.xml.parsers.*;
import javax.xml.xpath.*;
import org.w3c.dom.*;
Document lies(String xml) throws Exception {
    var f = DocumentBuilderFactory.newInstance();
    f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    var b = f.newDocumentBuilder();
    b.setErrorHandler(null);
    return b.parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));
}

void main() throws Exception {
    var gut = lies("""
        <bestellung nummer="5010">
          <position menge="12">Butterkuchen</position><position menge="2">Zopf</position>
        </bestellung>""");
    var xpath = XPathFactory.newInstance().newXPath();
    IO.println(xpath.evaluate("/bestellung/@nummer", gut) + ": "
             + xpath.evaluate("//position[@menge > 10]", gut));
    try {
        lies("""
            <!DOCTYPE b [ <!ENTITY x SYSTEM "file:///etc/passwd"> ]>
            <b>&x;</b>""");
    } catch (org.xml.sax.SAXParseException e) {
        IO.println("abgelehnt in Zeile " + e.getLineNumber());
    }
}
