#!/bin/bash
# Kuehlwacht, laeuft alle 10 Minuten
GRENZE=-18
for Z in `cat /home/eis/kuehl.csv`; do
T=`echo $Z | cut -d';' -f3`
if [ $T > $GRENZE ]; then
echo "$Z zu warm" | mail -s Alarm chef@polarstern.example
fi
done
cd /home/eis/tmp
rm *
curl -s "https://portal.example/api/puls?key=eis2019"
exit 0
