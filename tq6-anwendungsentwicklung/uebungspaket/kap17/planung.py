from datetime import date
from typing import Annotated, Protocol
from fastapi import Depends, FastAPI, HTTPException

class Verkaeufe(Protocol):
    def am_wochentag(self, torte: str, tag: int) -> list[int]: ...

class AusSpeicher:
    def am_wochentag(self, torte: str, tag: int) -> list[int]:
        return {("butterkuchen", 4): [22, 25, 24, 29]}.get((torte, tag), [])

def verkaeufe() -> Verkaeufe:
    return AusSpeicher()

app = FastAPI(title="Mengenplanung")

@app.get("/planung/{torte}")
def planung(torte: str, tag: date, daten: Annotated[Verkaeufe, Depends(verkaeufe)]):
    werte = daten.am_wochentag(torte, tag.weekday())
    if not werte:
        raise HTTPException(404, "Für diesen Tag gibt es noch keine Zahlen.")
    return {"torte": torte, "tag": tag, "vorschlag": round(sum(werte) / len(werte))}
