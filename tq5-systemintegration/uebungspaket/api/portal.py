"""Übungs-API: ein kleines Mandantenportal, nur Standardbibliothek.

Start:  python3 portal.py [Port]
Token:  nur-zum-ueben
"""
import json
import re
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

TOKEN = "nur-zum-ueben"
FRISTEN = {
    f["id"]: f for f in [
        {"id": 501, "mandant": "Bäckerei Hansen", "bezeichnung": "Umsatzsteuer-Voranmeldung",
         "faellig": "2028-12-11", "erledigt": False},
        {"id": 502, "mandant": "Hansa Druck GmbH", "bezeichnung": "Einspruch Körperschaftsteuer",
         "faellig": "2028-12-14", "erledigt": False},
        {"id": 503, "mandant": "Pub O'Malley", "bezeichnung": "Unterlagen anfordern",
         "faellig": "2028-12-15", "erledigt": False},
        {"id": 504, "mandant": "Café Elbblick", "bezeichnung": "Lohnsteuer-Anmeldung",
         "faellig": "2028-12-11", "erledigt": True},
        {"id": 505, "mandant": "Buchhandlung Quast", "bezeichnung": "Stellungnahme",
         "faellig": "2028-12-20", "erledigt": False},
    ]
}
BASIS = "/api/v1/fristen"


class Portal(BaseHTTPRequestHandler):
    """Beantwortet Anfragen an die Fristen."""

    protocol_version = "HTTP/1.1"
    wackelig = 0        # so viele Anfragen werden mit 503 beantwortet

    def antworte(self, status, daten=None, **kopf):
        """Schickt JSON mit Statuscode."""
        inhalt = b"" if daten is None else json.dumps(daten, ensure_ascii=False).encode()
        self.send_response(status)
        if inhalt:
            self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(inhalt)))
        for name, wert in kopf.items():
            self.send_header(name.replace("_", "-"), wert)
        self.end_headers()
        self.wfile.write(inhalt)

    def abgewiesen(self):
        """Prüft Verfügbarkeit und Token."""
        if Portal.wackelig > 0:
            Portal.wackelig -= 1
            self.antworte(503, {"fehler": "Wartung"}, Retry_After="1")
            return True
        if self.headers.get("Authorization") != f"Bearer {TOKEN}":
            self.antworte(401, {"fehler": "Token fehlt oder ist ungültig"}, WWW_Authenticate="Bearer")
            return True
        return False

    def frist(self):
        """Sucht die Frist aus dem Pfad."""
        treffer = re.fullmatch(rf"{BASIS}/(\d+)", urlsplit(self.path).path)
        return FRISTEN.get(int(treffer[1])) if treffer else None

    def do_GET(self):
        """Liste mit Filter und Seiten oder eine einzelne Frist."""
        if self.abgewiesen():
            return
        url = urlsplit(self.path)
        if url.path == BASIS:
            frage = {k: v[0] for k, v in parse_qs(url.query).items()}
            liste = sorted(FRISTEN.values(), key=lambda f: f["id"])
            if "erledigt" in frage:
                liste = [f for f in liste if f["erledigt"] == (frage["erledigt"] == "true")]
            seite, groesse = int(frage.get("seite", 1)), int(frage.get("groesse", 2))
            teil = liste[(seite - 1) * groesse: seite * groesse]
            mehr = seite * groesse < len(liste)
            self.antworte(200, {"daten": teil, "gesamt": len(liste),
                                "naechste_seite": seite + 1 if mehr else None})
        elif self.frist():
            self.antworte(200, self.frist())
        else:
            self.antworte(404, {"fehler": "nicht gefunden"})

    def do_PATCH(self):
        """Ändert das Feld erledigt."""
        roh = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.abgewiesen():
            return
        if self.frist() is None:
            self.antworte(404, {"fehler": "nicht gefunden"})
            return
        try:
            neu = json.loads(roh)
        except ValueError:
            self.antworte(400, {"fehler": "kein gültiges JSON"})
            return
        if set(neu) != {"erledigt"} or not isinstance(neu["erledigt"], bool):
            self.antworte(422, {"fehler": "erlaubt ist nur erledigt: true oder false"})
            return
        self.frist().update(neu)
        self.antworte(200, self.frist())

    def log_message(self, *_):
        """Still sein."""


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    if len(sys.argv) > 2:
        Portal.wackelig = int(sys.argv[2])
    ThreadingHTTPServer(("127.0.0.1", port), Portal).serve_forever()
