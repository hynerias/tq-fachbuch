import java.security.*;
import javax.crypto.*;
import javax.crypto.spec.*;
import tools.jackson.databind.json.*;
byte[] unterschreibe(String text, byte[] schluessel) throws GeneralSecurityException {
    var mac = Mac.getInstance("HmacSHA256");
    mac.init(new SecretKeySpec(schluessel, "HmacSHA256"));
    return mac.doFinal(text.getBytes(StandardCharsets.UTF_8));
}

String pruefe(String token, byte[] schluessel, long jetzt) throws GeneralSecurityException {
    String[] teile = token.split("\\.");
    byte[] soll = unterschreibe(teile[0] + "." + teile[1], schluessel);
    if (!MessageDigest.isEqual(soll, Base64.getUrlDecoder().decode(teile[2])))
        return "Signatur falsch";
    var inhalt = new JsonMapper().readTree(Base64.getUrlDecoder().decode(teile[1]));
    if (inhalt.get("exp").asLong() < jetzt) return "abgelaufen";
    if (!"zentrale".equals(inhalt.get("aud").asString())) return "nicht für uns";
    return "gültig für " + inhalt.get("sub").asString();
}

void main() throws GeneralSecurityException {
    byte[] schluessel = "nur-zum-ueben-mindestens-32-zeichen!".getBytes(StandardCharsets.UTF_8);
    var b64 = Base64.getUrlEncoder().withoutPadding();
    String kopf = b64.encodeToString("{\"alg\":\"HS256\"}".getBytes());
    String inhalt = b64.encodeToString(
        "{\"sub\":\"kasse-jork\",\"aud\":\"zentrale\",\"exp\":1885800000}".getBytes());
    String token = kopf + "." + inhalt + "."
                 + b64.encodeToString(unterschreibe(kopf + "." + inhalt, schluessel));
    IO.println(token.substring(0, 40) + "…");
    IO.println(pruefe(token, schluessel, 1885799000));
    IO.println(pruefe(token, schluessel, 1885800001));
    String gefaelscht = b64.encodeToString("{\"sub\":\"chef\"}".getBytes());
    IO.println(pruefe(kopf + "." + gefaelscht + "." + token.split("\\.")[2], schluessel, 0));
}
