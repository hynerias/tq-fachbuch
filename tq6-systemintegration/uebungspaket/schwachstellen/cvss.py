#!/usr/bin/env python3
"""Berechnet den CVSS-3.1-Grundwert aus einem Vektor.

python3 cvss.py AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H
"""
import math
import sys

W = {
    "AV": {"N": .85, "A": .62, "L": .55, "P": .2},
    "AC": {"L": .77, "H": .44},
    "UI": {"N": .85, "R": .62},
    "CIA": {"H": .56, "L": .22, "N": 0},
}
PR = {"U": {"N": .85, "L": .62, "H": .27}, "C": {"N": .85, "L": .68, "H": .5}}


def aufrunden(x):
    """Rundet nach der Vorschrift der Norm auf eine Stelle auf."""
    i = round(x * 100000)
    return i / 100000 if i % 10000 == 0 else (math.floor(i / 10000) + 1) / 10


def grundwert(vektor):
    m = dict(t.split(":") for t in vektor.replace("CVSS:3.1/", "").split("/"))
    s = m["S"]
    iss = 1 - math.prod(1 - W["CIA"][m[k]] for k in "CIA")
    wirkung = 6.42 * iss if s == "U" else 7.52 * (iss - .029) - 3.25 * (iss - .02) ** 15
    ausnutzung = 8.22 * W["AV"][m["AV"]] * W["AC"][m["AC"]] * PR[s][m["PR"]] * W["UI"][m["UI"]]
    if wirkung <= 0:
        return 0.0
    return aufrunden(min((1 if s == "U" else 1.08) * (wirkung + ausnutzung), 10))


def stufe(w):
    return ("keine" if w == 0 else "niedrig" if w < 4 else "mittel" if w < 7
            else "hoch" if w < 9 else "kritisch")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    w = grundwert(sys.argv[1])
    print(f"{w:.1f} {stufe(w)}".replace(".", ","))
