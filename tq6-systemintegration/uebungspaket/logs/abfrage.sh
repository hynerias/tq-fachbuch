#!/usr/bin/env bash
# Kleine Hilfe: LogQL ohne Oberflaeche.  ./abfrage.sh '{rechner="gerda"}' [Stunden]
set -Eeuo pipefail
bis=$(date +%s); von=$((bis - ${2:-192} * 3600))
curl -sG http://localhost:3100/loki/api/v1/query_range \
  --data-urlencode "query=$1" --data-urlencode "start=${von}000000000" \
  --data-urlencode "end=${bis}000000000" --data-urlencode "limit=${3:-20}" \
  --data-urlencode "step=${4:-3600}" |
python3 -c '
import json, sys, datetime as d
roh = sys.stdin.read()
try: e = json.loads(roh)["data"]["result"]
except ValueError: sys.exit(roh)
z = lambda s: d.datetime.fromtimestamp(float(s)).strftime("%a %d.%m. %H:%M:%S")
alle = []
for r in e:
    name = r.get("stream") or r["metric"]
    for t, w in r["values"]:
        t = int(t) / 1e9 if "stream" in r else t
        alle.append((float(t), w if "stream" in r else f"{w:>6}  " + " ".join(f"{k}={v}" for k, v in name.items())))
for t, w in sorted(alle): print(z(t), w)
'
