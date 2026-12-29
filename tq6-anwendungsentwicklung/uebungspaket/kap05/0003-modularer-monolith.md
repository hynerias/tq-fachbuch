# ADR 0003: Ein Programm mit vier Modulen
Stand: 07.05.2030, angenommen von S., N., J., F.

Lage: Ein Team, vier fachliche Kontexte, Last höchstens 200 Bestellungen je Stunde.
Entscheidung: Modularer Monolith. Module reden nur über ihre öffentliche Schnittstelle.
Verworfen: Microservices (zu viel Betrieb), ein Programm ohne Module (wächst zu).
Folgen: Eine Auslieferung, eine Datenbank, getrennte Schemas je Modul.
Risiko: Wände werden aus Bequemlichkeit durchbrochen. Eine Prüfung in der Pipeline
        meldet verbotene Importe.
Neu prüfen: wenn ein zweites Team dazukommt oder ein Modul eigene Server braucht.
