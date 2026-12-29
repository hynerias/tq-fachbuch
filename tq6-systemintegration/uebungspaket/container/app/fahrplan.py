#!/usr/bin/env python3
"""Kleiner Fahrplandienst: liest Abfahrten aus PostgreSQL, puffert sie in Redis."""
import json
import logging
import os
import pathlib
import signal
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import psycopg
import redis
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest

ANFRAGEN = Counter("fahrplan_anfragen_total", "Beantwortete Anfragen", ["pfad", "code"])
DAUER = Histogram("fahrplan_dauer_sekunden", "Dauer der Antwort", buckets=(0.005, 0.02, 0.1, 0.3, 0.8, 2))
logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(message)s")


def geheimnis(name):
    """Liest ein Geheimnis aus der Datei, deren Pfad in NAME_DATEI steht, sonst aus NAME."""
    datei = os.environ.get(f"{name}_DATEI")
    if datei:
        return pathlib.Path(datei).read_text(encoding="utf-8").strip()
    return os.environ.get(name, "")


def verbinde():
    return psycopg.connect(host=os.environ.get("DB_HOST", "db"), dbname="fahrplan", user="fahrplan",
                           password=geheimnis("DB_KENNWORT"), connect_timeout=3)


PUFFER = redis.Redis(host=os.environ.get("CACHE_HOST", "cache"), socket_timeout=1, socket_connect_timeout=1)


def abfahrten():
    try:
        treffer = PUFFER.get("abfahrten")
        if treffer:
            return json.loads(treffer)
    except redis.RedisError:
        pass  # ohne Puffer geht es langsamer, aber es geht
    with verbinde() as db:
        zeilen = db.execute("SELECT schiff, ziel, takt FROM linien ORDER BY ziel").fetchall()
    liste = [{"schiff": s, "ziel": z, "takt": t} for s, z, t in zeilen]
    try:
        PUFFER.setex("abfahrten", 30, json.dumps(liste))
    except redis.RedisError:
        pass
    return liste


class Dienst(BaseHTTPRequestHandler):
    def antworte(self, code, text, art="application/json; charset=utf-8"):
        daten = text.encode() if isinstance(text, str) else text
        self.send_response(code)
        self.send_header("Content-Type", art)
        self.send_header("Content-Length", str(len(daten)))
        self.end_headers()
        self.wfile.write(daten)
        return code

    def do_GET(self):
        start = time.monotonic()
        pfad = self.path.split("?")[0]
        try:
            if pfad == "/gesund":
                code = self.antworte(200, '{"status": "lebt"}')
            elif pfad == "/bereit":
                with verbinde() as db:
                    db.execute("SELECT 1")
                code = self.antworte(200, '{"status": "bereit"}')
            elif pfad == "/metrics":
                code = self.antworte(200, generate_latest(), CONTENT_TYPE_LATEST)
            elif pfad == "/":
                code = self.antworte(200, json.dumps(abfahrten(), ensure_ascii=False))
            else:
                code = self.antworte(404, '{"fehler": "nicht gefunden"}')
        except psycopg.Error as fehler:
            logging.error(json.dumps({"stufe": "error", "meldung": str(fehler).splitlines()[0]}, ensure_ascii=False))
            code = self.antworte(503, '{"fehler": "Datenbank nicht erreichbar"}')
        dauer = time.monotonic() - start
        name = pfad if pfad in ("/", "/gesund", "/bereit", "/metrics") else "andere"
        ANFRAGEN.labels(name, code).inc()
        DAUER.observe(dauer)
        if pfad not in ("/gesund", "/metrics"):
            logging.info(json.dumps({"stufe": "info", "pfad": pfad, "code": code, "ms": round(dauer * 1000)}))

    def log_message(self, *_):
        pass


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8080), Dienst)
    signal.signal(signal.SIGTERM, lambda *_: threading.Thread(target=server.shutdown).start())
    logging.info(json.dumps({"stufe": "info", "meldung": "Fahrplan bereit auf Port 8080"}))
    server.serve_forever()
