import csv, sys, os, smtplib, json
# from tkinter import *
DEBUG = 0

def check(f, x, m, d, t, flag=True, flag2=False):
    r = []
    try:
        for z in csv.DictReader(open(f), delimiter=";"):
            a = float(z["FreiGB"])
            b = float(z["GroesseGB"])
            if z["Standort"] == "Hamburg":
                p = a / b * 100
                if p < x:
                    if flag:
                        r.append(z["Name"] + ": nur noch " + str(round(p, 1)) + " % frei")
                    else:
                        r.append(z["Name"])
            elif z["Standort"] == "Lüneburg":
                p = a / b * 100
                if p < 10:
                    if flag:
                        r.append(z["Name"] + ": nur noch " + str(round(p, 1)) + " % frei")
                    else:
                        r.append(z["Name"])
    except:
        pass
    if flag2:
        r.sort()
    return r
    print("fertig")

def alt(f):
    # wird evtl. noch gebraucht
    for z in open(f):
        if "Hamburg" in z:
            print(z)

if __name__ == "__main__":
    for z in check(sys.argv[1], 10, None, 0, 86400):
        print(z)
