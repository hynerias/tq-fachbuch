-- läuft jede Nacht, Rechnungsdaten liegen in einer anderen Tabelle
UPDATE bestellung
   SET telefon = NULL, wunschtext = NULL, kontakt_geloescht_am = now()
 WHERE abgeholt_am < now() - interval '30 days'
   AND kontakt_geloescht_am IS NULL;
