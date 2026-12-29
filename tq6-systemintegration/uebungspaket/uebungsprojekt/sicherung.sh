#!/bin/bash
# laeuft jede Nacht um 1 Uhr auf ofen01
pg_dump -U postgres brotzeit > /var/sicherung/brotzeit.sql
echo "Sicherung erfolgreich"
