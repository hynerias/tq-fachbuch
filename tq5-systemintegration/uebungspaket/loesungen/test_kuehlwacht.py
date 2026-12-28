from datetime import datetime, timedelta

import pytest
from kuehlwacht import bewerte, pruefe

JETZT = datetime(2029, 5, 4, 13, 15)


@pytest.mark.parametrize("temperatur, urteil", [
    (-18.1, "ok"), (-18.0, "ok"), (-17.9, "zu warm"),
    (99.9, "Sensor defekt"), (-40.0, "ok"), (-40.1, "Sensor defekt"),
])
def test_bewerte(temperatur, urteil):
    assert bewerte(temperatur) == urteil


def test_schweigende_truhe_wird_gemeldet():
    frisch = (JETZT, -20.0)
    alt = (JETZT - timedelta(minutes=31), -20.0)
    meldungen = pruefe({"T1": frisch, "T2": frisch, "T3": alt}, JETZT)
    assert meldungen == ["T3: kein Messwert seit 12:44 Uhr", "T4: kein Messwert"]
