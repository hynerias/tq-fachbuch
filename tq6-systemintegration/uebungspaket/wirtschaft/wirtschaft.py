#!/usr/bin/env python3
"""ROI und Amortisation eines Automatisierungsvorhabens."""
import argparse

p = argparse.ArgumentParser(description=__doc__)
p.add_argument("--einmalig", type=float, required=True, help="Projektkosten in Euro")
p.add_argument("--stunden", type=float, required=True, help="gesparte Stunden je Monat")
p.add_argument("--satz", type=float, required=True, help="Kosten je Stunde in Euro")
p.add_argument("--laufend", type=float, default=0, help="laufende Kosten je Monat")
p.add_argument("--monate", type=int, default=36, help="Betrachtungszeitraum")
a = p.parse_args()

netto = a.stunden * a.satz - a.laufend
if netto <= 0:
    raise SystemExit("Das Vorhaben rechnet sich nie: Die laufenden Kosten sind zu hoch.")
gewinn = netto * a.monate - a.einmalig
print(f"Netto-Ersparnis je Monat: {netto:10.2f} Euro")
print(f"Amortisation nach:        {a.einmalig / netto:10.1f} Monaten")
print(f"Gewinn nach {a.monate} Monaten:   {gewinn:10.2f} Euro")
print(f"ROI nach {a.monate} Monaten:      {gewinn / a.einmalig:10.0%}")
