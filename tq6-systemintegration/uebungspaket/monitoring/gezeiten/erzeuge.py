#!/usr/bin/env python3
"""Erzeugt fuenf Tage Messwerte: Paketverlust zu gerda und zum Vergleich web01.

Die Werte sind erfunden, das Muster ist es nicht.
Ausgabe im Format OpenMetrics, passend fuer promtool.
"""
import math
import random
import sys
import time

TAGE, SCHRITT = 5, 60
PERIODE = 12.42 * 3600
random.seed(77)
ende = int(time.time()) // SCHRITT * SCHRITT - 600
anfang = ende - TAGE * 86400


def verlust(t, name):
    if name == "web01":
        return max(0, random.gauss(0.001, 0.001))
    welle = (1 + math.cos(2 * math.pi * (t - anfang - 9000) / PERIODE)) / 2
    return min(1, max(0, 0.02 + 0.38 * welle ** 3 + random.gauss(0, 0.02)))


print("# TYPE paketverlust_anteil gauge")
print("# HELP paketverlust_anteil Anteil verlorener Pakete je Minute")
for name in ("gerda", "web01"):
    for t in range(anfang, ende, SCHRITT):
        print(f'paketverlust_anteil{{instance="{name}"}} {verlust(t, name):.4f} {t}')
print("# EOF")
sys.stdout.flush()
