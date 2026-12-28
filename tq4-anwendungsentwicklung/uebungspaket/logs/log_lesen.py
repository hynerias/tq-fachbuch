"""Fasst ein PostgreSQL-Protokoll zusammen. Aufruf: python3 log_lesen.py datei.log"""
import re
import sys
from collections import Counter, defaultdict

# log_line_prefix = '%m [%p] %q%u@%d '
ZEILE = re.compile(r"^\S+ (\d\d:\d\d):\S+ \S+ \[(\d+)\] (\S+) (ERROR|FATAL|PANIC|LOG):\s+(.*)")
DAUER = re.compile(r"duration: ([\d.]+) ms\s+statement: (.*)")


def muster(text):
    """Namen und Zahlen ersetzen, damit gleiche Fehler zusammenfallen."""
    return re.sub(r"\d+", "#", re.sub(r"\"[^\"]*\"|'[^']*'", "?", text))


zaehler, zeiten, langsam = Counter(), defaultdict(list), []
with open(sys.argv[1], encoding="utf-8") as datei:
    for zeile in datei:
        if not (t := ZEILE.match(zeile)):
            continue
        uhrzeit, _, _, stufe, text = t.groups()
        if d := DAUER.match(text):
            langsam.append((float(d[1]), uhrzeit, muster(d[2])))
            continue
        schluessel = (stufe, muster(text))
        zaehler[schluessel] += 1
        zeiten[schluessel].append(uhrzeit)

for (stufe, text), anzahl in zaehler.most_common():
    von, bis = min(zeiten[stufe, text]), max(zeiten[stufe, text])
    print(f"{anzahl:3} {stufe:5} {von}-{bis} {text[:62]}")
print("Langsam:")
for ms, uhrzeit, sql in sorted(langsam, reverse=True)[:3]:
    print(f"{ms / 1000:6.1f} s {uhrzeit} {sql[:62]}")
