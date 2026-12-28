"""Tagesübersicht: Welche Bestellungen kamen an einem Kalendertag herein?"""

ALT = """SELECT bestellung_id FROM bestellung
         WHERE bestellt_am::date = %(tag)s ORDER BY 1"""

NEU = """SELECT bestellung_id FROM bestellung
         WHERE bestellt_am >= %(tag)s::date::timestamp AT TIME ZONE 'Europe/Berlin'
           AND bestellt_am < (%(tag)s::date + 1)::timestamp AT TIME ZONE 'Europe/Berlin'
         ORDER BY 1"""


def neue_bestellungen(db, tag, sql=NEU):
    return [nr for (nr,) in db.execute(sql, {"tag": tag})]
