"""Tests für den ganzen Ablauf, der Drucker ist ein Mock."""
import subprocess
from unittest.mock import patch

import pytest

from nachtlauf import cli
from nachtlauf.druck import drucke
from nachtlauf.fehler import DruckFehler


@pytest.fixture
def konfig(tmp_path, csv_datei):
    csv_datei("304;10416;Hansa Druck GmbH;Einspruch;2028-06-16;ALB")
    (tmp_path / "kanzlei.tar").touch()
    pfad = tmp_path / "nachtlauf.toml"
    pfad.write_text(
        f'[nachtlauf]\nexport = "{tmp_path}/fristen.csv"\n'
        f'sicherung = "{tmp_path}"\nplatte_warnung = 99\n', encoding="utf-8")
    return pfad


def test_druckt_die_liste(konfig):
    with patch("nachtlauf.cli.drucke") as drucker:
        code = cli.main(["-k", str(konfig), "--heute", "2028-06-12"])
    assert code == cli.OK
    text, name = drucker.call_args.args
    assert "Hansa Druck GmbH" in text
    assert name == "kurz"


def test_druckerfehler_ergibt_exit_code_2(konfig):
    with patch("nachtlauf.cli.drucke", side_effect=DruckFehler("Papierstau")):
        assert cli.main(["-k", str(konfig)]) == cli.FEHLER


def test_trocken_druckt_nicht(konfig, capsys):
    with patch("nachtlauf.cli.drucke") as drucker:
        cli.main(["-k", str(konfig), "--heute", "2028-06-12", "--trocken"])
    drucker.assert_not_called()
    assert "in 4 Tagen" in capsys.readouterr().out


def test_konfig_fehlt(tmp_path):
    assert cli.main(["-k", str(tmp_path / "nix.toml")]) == cli.FEHLER


def test_drucker_antwortet_nicht():
    abgelaufen = subprocess.TimeoutExpired("lp", 30)
    with patch("nachtlauf.druck.subprocess.run", side_effect=abgelaufen):
        with pytest.raises(DruckFehler, match="antwortet nicht"):
            drucke("Text", "kurz")
