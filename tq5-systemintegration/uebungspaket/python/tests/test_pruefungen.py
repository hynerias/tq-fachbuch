"""Tests für Platte, Sicherung und Aufräumen."""
import os
import time
from collections import namedtuple

import pytest

from nachtlauf import pruefungen

Platte = namedtuple("Platte", "total used free")


@pytest.mark.parametrize("frei, erwartet", [(100, 0), (20, 80), (1, 99), (0, 100)])
def test_platte_belegt(monkeypatch, frei, erwartet):
    monkeypatch.setattr(pruefungen.shutil, "disk_usage", lambda p: Platte(100, 100 - frei, frei))
    assert pruefungen.platte_belegt("/egal") == erwartet


def test_sicherung_alter(tmp_path):
    datei = tmp_path / "kanzlei.tar"
    datei.touch()
    vor_30_stunden = time.time() - 30 * 3600
    os.utime(datei, (vor_30_stunden, vor_30_stunden))
    assert pruefungen.sicherung_alter(tmp_path) == pytest.approx(30, abs=0.1)


def test_ohne_sicherung(tmp_path):
    assert pruefungen.sicherung_alter(tmp_path) is None


def test_aufraeumen_behaelt_die_juengsten(tmp_path):
    for tag in (10, 11, 12):
        (tmp_path / f"fristen_202806{tag}.csv").touch()
    weg = pruefungen.aufraeumen(tmp_path, "fristen_*.csv", behalten=2)
    assert [p.name for p in weg] == ["fristen_20280610.csv"]
    assert len(list(tmp_path.iterdir())) == 2


def test_aufraeumen_loescht_nie_alles(tmp_path):
    with pytest.raises(ValueError):
        pruefungen.aufraeumen(tmp_path, "*", behalten=0)
