#!/usr/bin/env python3
"""Erzeugt sieben Tage Protokoll der Reederei nach RFC 5424. Alles erfunden."""
import json
import random
from datetime import datetime, timedelta, timezone

random.seed(2029)
heute = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
zeilen = []


def log(t, rechner, dienst, stufe, text, pid=None, facility=4):
    zeit = t.strftime("%Y-%m-%dT%H:%M:%S.") + f"{t.microsecond // 1000:03d}Z"
    zeilen.append((t, f"<{facility * 8 + stufe}>1 {zeit} {rechner} {dienst} "
                      f"{pid or random.randint(400, 9999)} - - {text}"))


for tag in range(7, 0, -1):
    d = heute - timedelta(days=tag)
    # gerda: jeden Morgen eine Anmeldung an der Tastatur
    t = d + timedelta(hours=4, minutes=random.randint(28, 50), seconds=random.randint(0, 59))
    log(t, "gerda", "login", 6, "pam_unix(login:session): session opened for user onno(uid=1000)", 412)
    log(t + timedelta(seconds=1), "gerda", "login", 5, "LOGIN ON tty1 BY onno", 412)
    log(t + timedelta(seconds=random.randint(40, 90)), "gerda", "login", 6,
        "pam_unix(login:session): session closed for user onno", 412)
    # Verwaltung
    for _ in range(random.randint(8, 14)):
        t = d + timedelta(hours=random.uniform(6, 16))
        wer = random.choice(["samira", "jonas", "lasse"])
        r = random.choice(["web01", "web02", "db01"])
        log(t, r, "sshd", 6, f"Accepted publickey for {wer} from 10.6.0.{ {'samira': 91, 'jonas': 92, 'lasse': 93}[wer]} port {random.randint(40000, 60000)} ssh2")
        if random.random() < .5:
            log(t + timedelta(seconds=30), r, "sudo", 5,
                f"{wer} : TTY=pts/0 ; PWD=/home/{wer} ; USER=root ; COMMAND=/usr/bin/systemctl status nginx")
    # Tippfehler
    for _ in range(random.randint(1, 3)):
        log(d + timedelta(hours=random.uniform(6, 16)), "web01", "sshd", 6,
            f"Failed password for jonas from 10.6.0.92 port {random.randint(40000, 60000)} ssh2")
    # Grundrauschen aus dem Netz
    for _ in range(random.randint(15, 30)):
        log(d + timedelta(hours=random.uniform(0, 24)), "web01", "kernel", 4,
            f"[FW BLOCK] IN=eth0 SRC=198.51.100.{random.randint(1, 254)} DST=10.6.0.11 PROTO=TCP DPT={random.choice([23, 445, 3389, 8088])}", 0, 0)
    # Webserver
    for _ in range(400):
        t = d + timedelta(hours=min(23.9, max(0, random.gauss(12, 4))))
        ziel = random.choice(["/", "/", "/", "/linien/hanne", "/buchung", "/kontakt?mail=gast@example.org"])
        code = 200 if random.random() > .02 else random.choice([404, 503])
        log(t, random.choice(["web01", "web02"]), "nginx", 6, json.dumps(
            {"ip": f"192.0.2.{random.randint(1, 254)}", "pfad": ziel, "code": code,
             "ms": round(random.lognormvariate(3, .7))}), 20, 16)

# Vorgestern Nacht: 412 Versuche in sieben Minuten
d = heute - timedelta(days=2) + timedelta(hours=2, minutes=12)
namen = ["root"] * 5 + ["admin", "test", "oracle", "bent", "ftp", "kasse"]
for i in range(412):
    n = random.choice(namen)
    log(d + timedelta(seconds=i * 1.02), "web01", "sshd", 6,
        f"Failed password for {'' if n == 'root' else 'invalid user '}{n} from 203.0.113.77 port {random.randint(30000, 60000)} ssh2")

with open("reederei.log", "w") as f:
    f.writelines(z + "\n" for _, z in sorted(zeilen, key=lambda x: x[0]))
print(len(zeilen), "Zeilen geschrieben")
