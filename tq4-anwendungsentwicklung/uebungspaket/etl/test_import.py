import pytest
from import_kunden import telefon_saeubern, umwandeln

GUT = ["0024", "Öztürk", "Deniz", "(04141) 055212", "deniz@example.org", "Stade", "01.08.2012"]


@pytest.mark.parametrize("ein, aus", [
    ("04161/055201", "04161 055201"), ("(04141) 055212", "04141 055212"),
    ("040 055 01 52", "040 0550152"), ("", None), ("unbekannt", None)])
def test_telefon(ein, aus):
    assert telefon_saeubern(ein) == aus


def test_gute_zeile():
    k, hinweis = umwandeln(GUT)
    assert (k.nachname, k.angelegt_am.isoformat(), hinweis) == (
        "Öztürk", "2012-08-01T00:00:00+02:00", None)


@pytest.mark.parametrize("feld, wert, grund", [
    (6, "29.02.2001", "Datum"), (1, "  ", "lname"), (0, "", "cust_no")])
def test_ablehnung(feld, wert, grund):
    zeile = GUT.copy()
    zeile[feld] = wert
    with pytest.raises(ValueError, match=grund):
        umwandeln(zeile)
