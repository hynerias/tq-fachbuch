"""Tests für Auswahl und Darstellung."""
from datetime import date

import pytest

from nachtlauf.liste import auswahl, formatiere, resttext
from nachtlauf.modelle import Frist


def test_auswahl_sortiert_nach_datum(fristen, montag):
    ergebnis = auswahl(fristen, montag)
    assert [f.frist_id for f in ergebnis] == [312, 304]


def test_auswahl_ueber_monatsgrenze(fristen):
    ergebnis = auswahl(fristen, date(2028, 6, 28))
    assert 311 in [f.frist_id for f in ergebnis]


@pytest.mark.parametrize("tag", range(1, 32))
def test_jeder_tag_des_monats(tag):
    heute = date(2028, 8, 1)
    frist = Frist(1, "Test", "Test", date(2028, 8, tag), "ALB")
    assert auswahl([frist], heute, tage=31) == [frist]


@pytest.mark.parametrize("rest, text", [
    (-3, "seit 3 Tg. ÜBERFÄLLIG"),
    (-1, "seit gestern ÜBERFÄLLIG"),
    (0, "HEUTE"),
    (1, "morgen"),
    (14, "in 14 Tagen"),
])
def test_resttext(rest, text):
    assert resttext(rest) == text


def test_grenze_liegt_bei_14_tagen(montag):
    drin = Frist(1, "A", "x", date(2028, 6, 26), "ALB")
    draussen = Frist(2, "B", "x", date(2028, 6, 27), "ALB")
    assert auswahl([drin, draussen], montag) == [drin]


def test_negative_tage_sind_verboten(fristen, montag):
    with pytest.raises(ValueError, match="negativ"):
        auswahl(fristen, montag, tage=-1)


def test_leere_liste_sagt_es_deutlich(montag):
    assert "Wirklich keine" in formatiere([], montag)
