#!/bin/bash
# Nachtlauf Kanzlei  14.03.2014
# nicht anfassen!! H.
DIR=/srv/nacht
MAILAN=edv@kanzlei-albers.example
PW=sommer2014
echo "Start `date`" >> $DIR/log/nacht.log
cd $DIR

# Platte
P=`df $DIR | tail -1 | awk '{print $5}' | sed 's/%//'`
if [ $P > 90 ]; then
echo "Platte $P Prozent" | mail -s "Platte" $MAILAN
fi

# Fristen
curl -s -o export/fristen.csv ftp://export:$PW@srv11/fristen.csv
HT=`date +%d`
HM=`date +%m`
rm tmp/*
for Z in `cat export/fristen.csv | tr ' ' '_'`; do
FT=`echo $Z | cut -d';' -f5 | cut -c9-10`
FM=`echo $Z | cut -d';' -f5 | cut -c6-7`
N=`echo $Z | cut -d';' -f3`
B=`echo $Z | cut -d';' -f4`
if [ "$FM" = "$HM" ]; then
R=$(( FT - HT ))
if [ $R -ge 0 ]; then
if [ $R -le 14 ]; then
echo "$FT.$FM. $N $B ($R)" >> tmp/liste.txt
fi
fi
fi
done
sort tmp/liste.txt > tmp/druck.txt
lp -d kurz tmp/druck.txt

# Export aufheben
cp export/fristen.csv alt/fristen_`date +%Y%m%d`.csv

# Sicherung da?
A=`find sicherung -name "*.tar" -mtime -1 | wc -l`
if [ $A = 0 ]; then
echo "keine Sicherung" | mail -s "Sicherung" $MAILAN
fi

# Logs
mv log/nacht.log.1 log/nacht.log.2
mv log/nacht.log log/nacht.log.1
echo "Ende `date`" >> $DIR/log/nacht.log
exit 0
