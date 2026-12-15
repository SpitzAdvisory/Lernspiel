# -*- coding: utf-8 -*-
"""Baut nt/kapitel-20.json, «Elektrisch steuern und regeln».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k20"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# -------------------------------------------------------------- Bimetall
b = "bimetall"
blaetter.append({
 "bild": b, "titel": "Das Bimetall",
 "begriffe": ["Bimetall", "Ausdehnung", "messen", "steuern", "regeln"],
 "items": [
  spot(1, b, "Zeige den geschlossenen Kontakt im kalten Zustand.",
       "kalt: Kontakt geschlossen", 0.558, 0.194, 0.07,
       "Links beim Steuern."),
  wort(1, b, "Das Metall, das sich stärker ausdehnt, ist …", "Kupfer",
       "Eisen dehnt sich schwächer aus."),
  wahl(1, b, "Beim Erwärmen krümmt sich der Streifen, weil …",
       "die längere Schicht aussen liegt",
       ["beide Schichten gleich lang bleiben",
        "das Eisen sich stärker ausdehnt",
        "der Streifen schmilzt"],
       "Ungleiche Ausdehnung biegt ihn."),
  wahl(2, b, "Warm ist der Kontakt …", "offen",
       ["geschlossen", "verschmolzen", "unverändert"],
       "Die Lampe bleibt dunkel."),
  wahl(3, b, "Messen heisst …", "die Temperatur bestimmen",
       ["einen Schaltvorgang auslösen", "beides laufend verbinden",
        "den Strom erhöhen"],
       "Das Bimetall-Thermometer tut das."),
  wahl(4, b, "Regeln heisst …", "messen und steuern laufend verbinden",
       ["nur messen", "nur steuern", "den Strom abschalten"],
       "So hält der Wasserkocher seine Temperatur."),
  wahl(5, b, "Das aufgerollte Bimetall im Thermometer …", "dreht den Zeiger",
       ["öffnet den Kontakt", "misst den Strom",
        "erwärmt die Luft"],
       "Je wärmer, desto weiter dreht es."),
 ]})

# ---------------------------------------------------------------- Relais
b = "relais"
blaetter.append({
 "bild": b, "titel": "Das Relais",
 "begriffe": ["Relais", "Steuerstromkreis", "Arbeitsstromkreis",
              "Elektromagnet"],
 "items": [
  spot(1, b, "Zeige die Spule des Elektromagneten im linken Bild.",
       "Spule des Elektromagneten", 0.198, 0.361, 0.07,
       "Im Steuerstromkreis."),
  wort(1, b, "Der Stromkreis mit der kleinen Stromstärke heisst …",
       "Steuerstromkreis", "Der andere ist der Arbeitsstromkreis."),
  wahl(1, b, "Die beiden Stromkreise …", "berühren sich nirgends",
       ["sind miteinander verbunden", "teilen sich eine Batterie",
        "liegen in einem Draht"],
       "Verbunden sind sie allein über den Magneten."),
  wahl(2, b, "Ist der Steuerschalter offen, …", "steht der Motor",
       ["läuft der Motor", "fliesst grosser Strom",
        "zieht die Spule an"],
       "Die Spule ist stromlos."),
  wahl(3, b, "Fliesst im Steuerstromkreis Strom, …",
       "wird die Spule zum Elektromagneten und zieht den Kontakt zu",
       ["öffnet sich der Kontakt", "schmilzt der Draht",
        "steht der Motor still"],
       "Erst dann läuft der Motor."),
  wahl(4, b, "Der Nutzen des Relais liegt darin, dass …",
       "ein kleiner Strom eine grosse Maschine schaltet",
       ["der grosse Strom kleiner wird",
        "zwei Batterien zusammenarbeiten",
        "der Motor schneller läuft"],
       "Der harmlose Strom bleibt beim Menschen."),
  wahl(5, b, "Dasselbe Prinzip steckt …", "im Anlasser eines Autos",
       ["in der Glühlampe", "im Bimetall-Thermometer",
        "im Potentiometer"],
       "Und in der Umwälzpumpe der Heizung."),
 ]})

# ------------------------------------------------------------ Transistor
b = "transistor"
blaetter.append({
 "bild": b, "titel": "Der Transistor",
 "begriffe": ["Transistor", "Basis", "Kollektor", "Emitter", "Schaltzeichen"],
 "items": [
  spot(1, b, "Zeige die Basis im Schaltzeichen.", "Basis", 0.113, 0.353, 0.05,
       "Der Anschluss an der Seite."),
  spot(2, b, "Zeige den Kollektor im Schaltzeichen.", "Kollektor", 0.260, 0.197, 0.05,
       "Oben am Schaltzeichen."),
  wort(1, b, "Die drei Anschlüsse heissen Basis, Emitter und …", "Kollektor",
       "Die Kurzzeichen lauten B, E und C."),
  wahl(1, b, "Der Pfeil am Emitter zeigt …", "die Richtung, in der der Strom austritt",
       ["die Spannung", "den Widerstand", "die Temperatur"],
       "Darum heisst dieser Anschluss so."),
  wahl(2, b, "Der Steuerstrom fliesst hinein über …", "die Basis",
       ["den Kollektor", "den Emitter", "die Lampe"],
       "Und über den Emitter wieder hinaus."),
  wahl(3, b, "Der Arbeitsstrom fliesst hinein über …", "den Kollektor",
       ["die Basis", "den Emitter", "den Sensor"],
       "Der Rückweg führt ebenfalls über den Emitter."),
  wahl(4, b, "Der Transistor schaltet durch, wenn die Spannung zwischen Basis und Emitter …",
       "0,6 V erreicht", ["0 V beträgt", "12 V erreicht", "beliebig ist"],
       "Darunter bleibt er gesperrt."),
  wahl(5, b, "Ein winziger Steuerstrom …", "beherrscht einen viel grösseren Strom",
       ["kann nichts schalten", "erwärmt nur die Basis",
        "ersetzt die Batterie"],
       "Darin liegt der Nutzen des Bauteils."),
 ]})

# ------------------------------------------------------------- Regelkreis
b = "regelkreis"
blaetter.append({
 "bild": b, "titel": "Der Regelkreis",
 "begriffe": ["Sensor", "Steuergerät", "Sollwert", "Messwert", "Regelkreis"],
 "items": [
  spot(1, b, "Zeige den Schritt, in dem der Sensor misst.", "Sensor misst",
       0.269, 0.212, 0.07, "Oben links im Kreis."),
  wort(1, b, "Der gewünschte Wert heisst …", "Sollwert",
       "Mit ihm wird der Messwert verglichen."),
  wahl(1, b, "Verglichen wird der Messwert …", "mit dem Sollwert",
       ["mit der Temperatur draussen", "mit dem Strom",
        "mit dem Widerstand"],
       "Das tut das Steuergerät."),
  wahl(2, b, "Bei einer Abweichung …", "löst das Steuergerät einen Schaltvorgang aus",
       ["bleibt alles gleich", "fällt der Sensor aus",
        "wird der Sollwert geändert"],
       "Heizung, Motor oder Display reagieren."),
  wahl(3, b, "Der Kreis schliesst sich, weil …",
       "die neue Lage wieder gemessen wird",
       ["das Gerät abschaltet", "der Sollwert verschwindet",
        "der Sensor sich erwärmt"],
       "Messen und Steuern greifen ineinander."),
  mehr(1, b, "Welche Bauteile können als Sensor dienen? Wähle alle aus.",
       ["Fotowiderstand", "Heissleiter", "Bimetall"],
       ["Relais", "Motor"],
       "Im ersten Feld des Regelkreises genannt."),
  reihe(1, b, "Bringe den Regelkreis in die richtige Reihenfolge.",
        ["der Sensor misst",
         "das Steuergerät vergleicht mit dem Sollwert",
         "das Steuergerät schaltet",
         "das Gerät ändert die Lage in der Umgebung"],
        "Vier nummerierte Felder im Kreis."),
 ]})

# ----------------------------------------------------- Sensor-Widerstände
b = "sensor-widerstaende"
blaetter.append({
 "bild": b, "titel": "Fotowiderstand, Heissleiter und Kaltleiter",
 "begriffe": ["Fotowiderstand", "Heissleiter", "Kaltleiter", "NTC", "PTC",
              "Sensor"],
 "items": [
  spot(1, b, "Zeige den Fotowiderstand.", "Fotowiderstand", 0.170, 0.242, 0.07,
       "Links aussen."),
  spot(2, b, "Zeige den Kaltleiter.", "Kaltleiter", 0.812, 0.242, 0.07,
       "Rechts aussen."),
  wort(1, b, "Die Abkürzung für den Heissleiter lautet …", "NTC",
       "Beim Kaltleiter heisst sie PTC."),
  wahl(1, b, "Beim Fotowiderstand gilt: mehr Licht, …", "weniger Widerstand",
       ["mehr Widerstand", "gleicher Widerstand", "kein Strom"],
       "Darum eignet er sich als Lichtsensor."),
  wahl(2, b, "Beim Heissleiter gilt: mehr Wärme, …", "weniger Widerstand",
       ["mehr Widerstand", "gleicher Widerstand", "keine Wirkung"],
       "Daher der Name: er leitet heiss besser."),
  wahl(3, b, "Beim Kaltleiter gilt: mehr Wärme, …", "mehr Widerstand",
       ["weniger Widerstand", "gleicher Widerstand", "kein Strom"],
       "Er leitet kalt besser."),
  wahl(4, b, "Solche Bauteile heissen Sensoren, weil sie …",
       "Licht oder Wärme in einen elektrischen Wert wandeln",
       ["Strom erzeugen", "Strom speichern", "Wärme erzeugen"],
       "Damit kann ein Steuergerät rechnen."),
  wahl(5, b, "Für eine Strassenlampe, die bei Dunkelheit einschaltet, eignet sich …",
       "der Fotowiderstand", ["der Heissleiter", "der Kaltleiter",
        "das Relais allein"],
       "Sie soll auf Licht reagieren."),
 ]})

# ---------------------------------------------------------- Potentiometer
b = "potentiometer"
blaetter.append({
 "bild": b, "titel": "Das Potentiometer",
 "begriffe": ["Potentiometer", "Schleifer", "Widerstandsbahn"],
 "items": [
  wort(1, b, "Der bewegliche Abgriff heisst …", "Schleifer",
       "Er teilt die Widerstandsbahn."),
  wahl(1, b, "Steht der Schleifer links, ist der Weg durch die Bahn …", "kurz",
       ["lang", "unterbrochen", "gleich lang wie rechts"],
       "Wenig Widerstand, viel Strom."),
  wahl(2, b, "Je länger der Weg des Stroms durch die Bahn, …",
       "desto grösser der Widerstand",
       ["desto kleiner der Widerstand", "desto grösser der Strom",
        "desto heller die Lampe"],
       "Die Lampe leuchtet dann schwächer."),
  wahl(3, b, "Mit dem Potentiometer lässt sich die Helligkeit …",
       "stufenlos einstellen",
       ["nur ein- und ausschalten", "in drei Stufen einstellen",
        "gar nicht verändern"],
       "Der Schleifer gleitet durchgehend."),
  wahl(4, b, "Steht der Schleifer rechts, leuchtet die Lampe …", "schwach",
       ["hell", "gar nicht", "gleich hell wie links"],
       "Viel Widerstand, wenig Strom."),
 ]})

# ------------------------------------------------------- Transistor-Modell
b = "transistor-modell"
blaetter.append({
 "bild": b, "titel": "Der Transistor im Wasserstrom-Modell",
 "begriffe": ["Modell", "Ventil", "Hebel", "Basisstrom"],
 "items": [
  wort(1, b, "Im Modell entspricht der Transistor dem …", "Ventil",
       "Es lässt den grossen Strom durch oder sperrt ihn."),
  wahl(1, b, "Dem Hebel am Ventil entspricht …", "die Basis",
       ["der Kollektor", "der Emitter", "das grosse Rohr"],
       "Dort greift die Steuerung an."),
  wahl(2, b, "Dem grossen Rohr entsprechen …", "Kollektor und Emitter",
       ["Basis und Emitter", "Basis und Kollektor",
        "das Ventil allein"],
       "Durch sie fliesst der Arbeitsstrom."),
  wahl(3, b, "Dem wenigen Wasser am Hebel entspricht …", "der kleine Basisstrom",
       ["der grosse Arbeitsstrom", "die Spannung",
        "der Widerstand"],
       "Er genügt, um das Ventil zu öffnen."),
  wahl(4, b, "Das Modell zeigt: ein kleiner Strom …", "schaltet einen viel grösseren",
       ["erzeugt einen grösseren", "verstärkt sich selbst",
        "ersetzt die Batterie"],
       "Darum heisst der Transistor ein Schalter ohne bewegliche Teile."),
 ]})

kap = {"id": "nt-kap20", "fach": "Natur und Technik", "kapitel": 20,
       "titel": "Elektrisch steuern und regeln", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
