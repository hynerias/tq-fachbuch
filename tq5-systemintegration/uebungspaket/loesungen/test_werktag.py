from datetime import date

import pytest
from werktag import naechster_werktag

NEUJAHR = date(2029, 1, 1)


@pytest.mark.parametrize("tag, erwartet", [
    (date(2029, 2, 9), date(2029, 2, 9)),       # Freitag bleibt
    (date(2029, 2, 10), date(2029, 2, 12)),     # Samstag -> Montag
    (date(2029, 2, 11), date(2029, 2, 12)),     # Sonntag -> Montag
    (date(2028, 12, 30), date(2029, 1, 2)),     # Samstag vor Neujahr -> Dienstag
])
def test_naechster_werktag(tag, erwartet):
    assert naechster_werktag(tag, {NEUJAHR}) == erwartet
