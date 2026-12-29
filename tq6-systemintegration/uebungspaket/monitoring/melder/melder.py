#!/usr/bin/env python3
"""Nimmt Meldungen des Alertmanagers an und schreibt sie ins Protokoll.

Steht im Labor an der Stelle von Chat, E-Mail oder Ticketsystem.
"""
import json
from http.server import BaseHTTPRequestHandler, HTTPServer


class Melder(BaseHTTPRequestHandler):
    def do_POST(self):
        daten = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        for a in daten["alerts"]:
            zeichen = "ALARM" if a["status"] == "firing" else "ERLEDIGT"
            print(f"[{self.path.strip('/')}] {zeichen} {a['labels']['alertname']}: "
                  f"{a['annotations'].get('kurz', '')}", flush=True)
        self.send_response(204)
        self.end_headers()

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    HTTPServer(("", 8000), Melder).serve_forever()
