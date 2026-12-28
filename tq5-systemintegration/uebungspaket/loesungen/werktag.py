"""Verschiebt Fristen vom Wochenende und Feiertag auf den nächsten Werktag."""
from datetime import date, timedelta


def naechster_werktag(tag: date, feiertage=frozenset()) -> date:
    """Liefert tag selbst oder den nächsten Tag, der Werktag ist."""
    while tag.weekday() >= 5 or tag in feiertage:
        tag += timedelta(days=1)
    return tag
