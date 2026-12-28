"""Übergabe der Liste an den Drucker."""
import subprocess

from .fehler import DruckFehler


def drucke(text: str, drucker: str, timeout: int = 30) -> None:
    """Schickt den Text an CUPS. Wirft DruckFehler, wenn das scheitert."""
    try:
        subprocess.run(
            ["lp", "-d", drucker, "-"],
            input=text, text=True, check=True,
            capture_output=True, timeout=timeout,
        )
    except FileNotFoundError as fehler:
        raise DruckFehler("Programm lp fehlt") from fehler
    except subprocess.TimeoutExpired as fehler:
        raise DruckFehler(f"Drucker {drucker} antwortet nicht") from fehler
    except subprocess.CalledProcessError as fehler:
        raise DruckFehler(fehler.stderr.strip() or "lp meldet Fehler") from fehler
