#!/usr/bin/env python3
"""Kleine CMDB auf Dateibasis (braucht PyYAML).
  cmdb.py pruefen             Bezuege, Nummern und Pflichtangaben pruefen
  cmdb.py wirkung NAME        Was ist betroffen, wenn NAME ausfaellt?
  cmdb.py abgleich FAKTEN     Soll (CMDB) und Ist (JSON) vergleichen
  cmdb.py seiten ORDNER       je Baustein eine Markdown-Seite schreiben"""
import json, sys, pathlib
import yaml

ci = yaml.safe_load((pathlib.Path(__file__).parent / "cmdb.yml").read_text(encoding="utf-8"))
bezuege = lambda c: c.get("braucht", []) + c.get("braucht_eins_von", [])

def pruefen():
    f, nummern = [], {}
    for k, c in ci.items():
        f += [f"{k}: {p} fehlt" for p in ("nr", "art", "name", "verantwortlich", "automatisierung") if p not in c]
        f += [f"{k}: unbekannter Bezug {b}" for b in bezuege(c) if b not in ci]
        if c.get("nr") in nummern: f.append(f"{k}: Nummer {c['nr']} schon bei {nummern[c['nr']]}")
        nummern[c.get("nr")] = k
    print("\n".join(f) or f"{len(ci)} Bausteine, keine Fehler")
    return bool(f)

def wirkung(start):
    aus = {start}
    while True:
        neu = {k for k, c in ci.items() if k not in aus and (
            set(c.get("braucht", [])) & aus or
            c.get("braucht_eins_von") and set(c["braucht_eins_von"]) <= aus)}
        if not neu: break
        aus |= neu
    wackelt = [k for k, c in ci.items() if k not in aus and set(c.get("braucht_eins_von", [])) & aus]
    print("Faellt aus:     ", ", ".join(k for k in ci if k in aus and k != start) or "sonst nichts")
    print("Ohne Reserve:   ", ", ".join(wackelt) or "nichts")

def abgleich(datei):
    ist, f = json.loads(pathlib.Path(datei).read_text()), 0
    for k in sorted(set(ist) - set(ci)): print(f"NICHT IN CMDB  {k}"); f += 1
    for k, werte in sorted(ist.items()):
        for w, v in werte.items():
            soll = ci.get(k, {}).get(w)
            if soll is not None and soll != v: print(f"ABWEICHUNG     {k:<8}{w:<8} soll {soll}  ist {v}"); f += 1
    print(f"{f} Abweichungen"); return bool(f)

def seiten(ordner):
    o = pathlib.Path(ordner); o.mkdir(parents=True, exist_ok=True)
    for k, c in ci.items():
        z = [f"# {c['name']}", "", "<!-- erzeugt aus cmdb.yml, nicht von Hand aendern -->", "", "| Angabe | Wert |", "|---|---|",
             f"| Baustein | {c['nr']} (`{k}`) |", f"| Art | {c['art']} |", f"| Verantwortlich | {c['verantwortlich']} |",
             f"| Automatisierung | {c['automatisierung']} |",
             f"| Braucht | {', '.join(f'[{b}]({b}.md)' for b in bezuege(c)) or 'nichts'} |",
             f"| Wird gebraucht von | {', '.join(f'[{x}]({x}.md)' for x, y in ci.items() if k in bezuege(y)) or 'niemandem'} |"]
        if "hinweis" in c: z += ["", f"**Hinweis:** {c['hinweis']}"]
        (o / f"{k}.md").write_text("\n".join(z) + "\n", encoding="utf-8")
    print(f"{len(ci)} Seiten geschrieben")

if len(sys.argv) < 2 or sys.argv[1] not in ("pruefen", "wirkung", "abgleich", "seiten"): sys.exit(__doc__)
sys.exit(globals()[sys.argv[1]](*sys.argv[2:]) or 0)
