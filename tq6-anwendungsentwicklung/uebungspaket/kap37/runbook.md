# Runbook: Zurück auf die vorige Fassung

```text
Wann:       Nach dem Umschalten steigen die Fehler über 2 % (Anzeige „Shop“).
Dauer:      2 Minuten. Kunden merken nichts.
Darf:       alle mit Bereitschaft, ohne Rückfrage.

1. Aktive Seite ansehen:      shop status
   Erwartet: "aktiv: gruen, bereit: blau"
2. Zurückschalten:            shop umschalten blau
   Erwartet: "aktiv: blau"
3. Prüfen:                    curl -s https://shop.example/gesund
   Erwartet: "ok" und die ALTE Versionsnummer
4. Fünf Minuten Anzeige beobachten, dann Nele eine Nachricht schreiben.

Wenn Schritt 2 "blau nicht bereit" meldet: NICHT weitermachen. Nele anrufen.
```
