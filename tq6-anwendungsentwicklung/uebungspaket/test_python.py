"""Tests zu den Kapiteln 17 und 18. Start: python -m pytest"""
from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from kap17.planung import app
from kap18.modelle import Bestellung

kunde = TestClient(app)


def wunsch(**anders):
    return {"filiale": "stade", "abholtag": str(date.today() + timedelta(days=3)),
            "positionen": [{"torte_id": "kirsch", "stueck": 2}], **anders}


def test_vorschlag_ist_der_durchschnitt():
    antwort = kunde.get("/planung/butterkuchen", params={"tag": "2030-09-06"})
    assert antwort.json()["vorschlag"] == 25


def test_ohne_zahlen_kein_vorschlag():
    assert kunde.get("/planung/mohnkuchen", params={"tag": "2030-09-06"}).status_code == 404


def test_gute_bestellung():
    assert Bestellung.model_validate(wunsch()).positionen[0].stueck == 2


@pytest.mark.parametrize("falsch", [
    {"abholtag": "2020-01-01"},
    {"rabatt": 50},
    {"positionen": [{"torte_id": "kirsch", "stueck": -3}]},
    {"positionen": [{"torte_id": "kirsch", "stueck": "2"}]},
])
def test_schlechte_bestellung(falsch):
    with pytest.raises(ValidationError):
        Bestellung.model_validate(wunsch(**falsch))
