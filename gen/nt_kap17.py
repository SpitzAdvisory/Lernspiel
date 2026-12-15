# -*- coding: utf-8 -*-
"""Baut nt/kapitel-17.json, «Energieformen und Energieumwandlungen».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k17"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ---------------------------------------------------------- Energieformen
b = "energieformen"
blaetter.append({
 "bild": b, "titel": "Die Energieformen",
 "begriffe": ["Bewegungsenergie", "Lageenergie", "elektrische Energie",
              "chemische Energie", "thermische Energie", "Lichtenergie"],
 "items": [
  spot(1, b, "Zeige die Lageenergie.", "Lageenergie", 0.500, 0.338, 0.07,
       "Oben in der Mitte."),
  spot(2, b, "Zeige die chemische Energie.", "chemische Energie", 0.191, 0.756, 0.07,
       "Unten links."),
  wort(1, b, "Die Energie der Höhe über dem Boden heisst …", "Lageenergie",
       "Das Wasser im Speichersee hat sie."),
  wort(2, b, "Die Energie, die in Stoffen steckt, heisst …", "chemische Energie",
       "Die Wunderkerze gibt sie frei."),
  wort(3, b, "Die Energie der Wärme heisst …", "thermische Energie",
       "Das Wasser auf dem Herd nimmt sie auf."),
  wahl(1, b, "In jeder Bewegung steckt …", "Bewegungsenergie",
       ["Lageenergie", "Lichtenergie", "chemische Energie"],
       "Zum Beispiel im Anlauf vor dem Sprung."),
  wahl(2, b, "Als Strahlung kommt an …", "die Lichtenergie",
       ["die thermische Energie", "die elektrische Energie",
        "die Lageenergie"],
       "Zum Beispiel das Licht der Sonne."),
  wahl(3, b, "Energie kann …", "von einer Form in eine andere umgewandelt werden",
       ["verschwinden", "neu entstehen", "nur gespeichert werden"],
       "Verschwinden tut sie nie."),
  mehr(1, b, "Welche Energieformen stecken in einer brennenden Kerze? Wähle alle aus.",
       ["Lichtenergie", "thermische Energie"],
       ["Lageenergie", "elektrische Energie"],
       "Sie leuchtet und wärmt."),
 ]})

# --------------------------------------------------------------- Halfpipe
b = "halfpipe"
blaetter.append({
 "bild": b, "titel": "Energieumwandlung in der Halfpipe",
 "begriffe": ["Lageenergie", "Bewegungsenergie", "Energieerhaltung"],
 "items": [
  wahl(1, b, "Ganz oben in der Halfpipe steckt die Energie …", "in der Lage",
       ["in der Bewegung", "im Licht", "in der Wärme"],
       "Dort ist das Tempo am kleinsten."),
  wahl(2, b, "Ganz unten steckt die Energie …", "in der Bewegung",
       ["in der Lage", "in der Wärme", "im Licht"],
       "Dort ist das Tempo am grössten."),
  wahl(3, b, "Auf halber Höhe …", "steckt die Energie in beiden Formen",
       ["steckt die ganze Energie in der Lage",
        "steckt die ganze Energie in der Bewegung",
        "ist keine Energie vorhanden"],
       "Ein Teil in der Höhe, ein Teil im Tempo."),
  wahl(4, b, "Die Summe der beiden Energien …", "bleibt gleich",
       ["nimmt ständig zu", "nimmt ständig ab", "ist null"],
       "Umgewandelt wird nur von einer Form in die andere."),
  wahl(5, b, "Ohne Reibung käme der Fahrer auf der anderen Seite …",
       "genau gleich hoch hinauf",
       ["höher hinauf", "weniger hoch hinauf", "nicht mehr hoch"],
       "Die Energie bliebe vollständig erhalten."),
  reihe(1, b, "Bringe die Fahrt von der Abfahrt bis zur Mitte in die richtige Reihenfolge.",
        ["ganz oben: die Lageenergie ist am grössten",
         "auf halber Höhe: beide Formen zu gleichen Teilen",
         "ganz unten: die Bewegungsenergie ist am grössten"],
        "Je tiefer, desto schneller."),
 ]})

# ----------------------------------------------------------- Wirkungsgrad
b = "wirkungsgrad"
blaetter.append({
 "bild": b, "titel": "Der Wirkungsgrad",
 "begriffe": ["Wirkungsgrad", "Nutzenergie", "Verlustenergie",
              "Energieentwertung"],
 "items": [
  spot(1, b, "Zeige die Nutzenergie.", "Nutzenergie", 0.357, 0.266, 0.04,
       "Oben rechts vom Balken, 16 Prozent."),
  spot(2, b, "Zeige die Verlustenergie als Wärme.", "Verlustenergie",
       0.357, 0.455, 0.04, "Der grösste Teil im Bild."),
  wort(1, b, "Der Teil, der dem Zweck dient, heisst …", "Nutzenergie",
       "Beim Auto ist das die Bewegung."),
  wahl(1, b, "Der Wirkungsgrad ist …", "Nutzenergie geteilt durch eingesetzte Energie",
       ["eingesetzte Energie geteilt durch Nutzenergie",
        "Nutzenergie mal Verlustenergie",
        "Verlustenergie geteilt durch Nutzenergie"],
       "Angegeben wird er meist in Prozent."),
  wahl(2, b, "Ein Gerät mit 60 Prozent Wirkungsgrad nutzt …",
       "60 Prozent der eingesetzten Energie",
       ["60 Prozent der Verlustenergie", "40 Prozent der eingesetzten Energie",
        "die ganze Energie"],
       "Die übrigen 40 Prozent bleiben ungenutzt."),
  wahl(3, b, "Beim Auto mit Verbrennungsmotor gehen rund 75 Prozent …",
       "als Wärme verloren",
       ["in die Bewegung", "ins Licht", "in die Lenkung"],
       "Darum ist der Wirkungsgrad so klein."),
  wahl(4, b, "Der ungenutzte Teil wird zu …", "thermischer Energie",
       ["Lichtenergie", "Lageenergie", "chemischer Energie"],
       "Er geht an die Umgebung."),
  wahl(5, b, "Energieentwertung heisst: die Energie ist …",
       "nicht verloren, aber für den Zweck nicht mehr brauchbar",
       ["verschwunden", "vernichtet", "verdoppelt"],
       "Sie ist nur so verteilt, dass niemand sie mehr nutzen kann."),
 ]})

# ------------------------------------------------------ Turbine, Generator
b = "turbine-generator"
blaetter.append({
 "bild": b, "titel": "Turbine und Generator",
 "begriffe": ["Turbine", "Generator", "Welle", "Umwandlungskette"],
 "items": [
  wort(1, b, "Das Schaufelrad im Kraftwerk heisst …", "Turbine",
       "Wasser, Wind oder Dampf treiben es an."),
  wort(2, b, "Elektrischen Strom erzeugt der …", "Generator",
       "Er wird von der Welle gedreht."),
  wahl(1, b, "Die Welle verbindet …", "Turbine und Generator",
       ["Antrieb und Turbine", "Generator und Verbraucher",
        "Netz und Gerät"],
       "Sie überträgt die Drehung."),
  wahl(2, b, "Im Generator wird Bewegungsenergie zu …", "elektrischer Energie",
       ["thermischer Energie", "Lageenergie", "Lichtenergie"],
       "Das letzte Glied der Kette."),
  wahl(3, b, "Angetrieben wird die Turbine von …", "Wasser, Wind oder Dampf",
       ["elektrischem Strom", "Licht", "Wärme allein"],
       "Alles trifft auf die Schaufeln."),
  reihe(1, b, "Bringe die Umwandlungskette in die richtige Reihenfolge.",
        ["Antrieb durch Wasser, Wind oder Dampf",
         "die Turbine dreht sich",
         "die Welle überträgt die Drehung",
         "der Generator erzeugt Strom",
         "der Strom geht zu den Verbrauchern"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# --------------------------------------------------------- Pumpspeicher
b = "pumpspeicher"
blaetter.append({
 "bild": b, "titel": "Das Pumpspeicherkraftwerk",
 "begriffe": ["Speichersee", "Druckrohr", "Turbinenbetrieb", "Pumpbetrieb",
              "Lageenergie"],
 "items": [
  spot(1, b, "Zeige den oberen Speichersee.", "oberer Speichersee",
       0.150, 0.389, 0.07, "Links oben hinter der Staumauer."),
  spot(2, b, "Zeige das Druckrohr.", "Druckrohr", 0.483, 0.202, 0.06,
       "Das Rohr vom oberen See zum Kraftwerk."),
  wort(1, b, "Bei hohem Bedarf fliesst das Wasser …", "nach unten",
       "Dann läuft der Turbinenbetrieb."),
  wort(2, b, "Bei Überschuss wird das Wasser …", "nach oben gepumpt",
       "Dann läuft der Pumpbetrieb."),
  wahl(1, b, "Im Pumpbetrieb steckt die Energie danach …", "in der Lage des Wassers",
       ["in der Wärme", "im Licht", "in der Bewegung"],
       "Der See oben ist der Speicher."),
  wahl(2, b, "Der Höhenunterschied zwischen den Seen soll …",
       "möglichst gross sein",
       ["möglichst klein sein", "genau 100 Meter betragen",
        "keine Rolle spielen"],
       "Je grösser die Höhe, desto mehr Lageenergie."),
  wahl(3, b, "Das Pumpspeicherkraftwerk dient dazu, …", "Energie zu speichern",
       ["Energie zu erzeugen", "Wasser zu reinigen",
        "Wärme zu gewinnen"],
       "Strom lässt sich schlecht lagern, Wasser gut."),
  wahl(4, b, "Ein bekanntes Werk dieser Art in der Schweiz steht …",
       "beim Grimselpass", ["am Rheinfall", "am Genfersee",
        "im Tessin bei Lugano"],
       "Das Kraftwerk Oberhasli."),
 ]})

# ------------------------------------------------------- Volta, galvanisch
b = "volta-galvanisch"
blaetter.append({
 "bild": b, "titel": "Volta-Säule und galvanisches Element",
 "begriffe": ["Volta-Säule", "galvanisches Element", "Zink", "Kupfer",
              "Salzlösung", "Spannung"],
 "items": [
  wort(1, b, "Das Metall, das Elektronen abgibt, ist …", "Zink",
       "Am Kupfer kommen sie an."),
  wort(2, b, "Zwischen den beiden Metallen liegt eine …", "Salzlösung",
       "Bei Volta ein Tuch mit Salzwasser."),
  wahl(1, b, "Ein galvanisches Element besteht aus …",
       "zwei verschiedenen Metallen in einer Salzlösung",
       ["zwei gleichen Metallen in Wasser",
        "einem Metall in Säure", "zwei Tüchern"],
       "Erst der Unterschied erzeugt die Spannung."),
  wahl(2, b, "Volta stapelte viele Elemente übereinander, um …",
       "eine brauchbare Spannung zu erreichen",
       ["Platz zu sparen", "das Lämpchen zu kühlen",
        "die Salzlösung zu halten"],
       "So entstand die erste Batterie."),
  wahl(3, b, "In der Batterie wird chemische Energie zu …", "elektrischer Energie",
       ["Lichtenergie", "Lageenergie", "thermischer Energie"],
       "Darum leuchtet das Lämpchen."),
  wahl(4, b, "Die Volta-Säule entstand im Jahr …", "1800",
       ["1600", "1700", "1900"],
       "Im Bild über der Zeichnung vermerkt."),
 ]})

# ------------------------------------------------- Primär- und Nutzenergie
b = "primaer-nutzenergie"
blaetter.append({
 "bild": b, "titel": "Von der Primärenergie zur Nutzenergie",
 "begriffe": ["Primärenergie", "Sekundärenergie", "Nutzenergie", "Abwärme"],
 "items": [
  spot(1, b, "Zeige die Primärenergie.", "Primärenergie", 0.161, 0.398, 0.07,
       "Links aussen."),
  spot(2, b, "Zeige die Nutzenergie.", "Nutzenergie", 0.839, 0.398, 0.07,
       "Rechts aussen."),
  wort(1, b, "Sonne, Wind, Wasser, Erdöl, Gas, Holz und Uran sind …",
       "Primärenergie", "Sie kommen so in der Natur vor."),
  wort(2, b, "Strom, Benzin und Fernwärme sind …", "Sekundärenergie",
       "Sie entstehen erst durch Umwandlung."),
  wahl(1, b, "Licht, Wärme und Bewegung im Haushalt sind …", "Nutzenergie",
       ["Primärenergie", "Sekundärenergie", "Abwärme"],
       "Das letzte Glied der Kette."),
  wahl(2, b, "Aus Primärenergie wird Sekundärenergie …", "im Kraftwerk oder in der Raffinerie",
       ["in der Lampe", "in der Heizung", "in der Sonne"],
       "Dort findet die erste Umwandlung statt."),
  wahl(3, b, "Bei jeder Umwandlung …", "geht ein Teil als Wärme an die Umgebung",
       ["gewinnt man Energie dazu", "bleibt alles erhalten und nutzbar",
        "verschwindet Energie ganz"],
       "Diese Abwärme nutzt niemand mehr."),
  reihe(1, b, "Bringe die Kette in die richtige Reihenfolge.",
        ["Primärenergie", "Kraftwerk oder Raffinerie", "Sekundärenergie",
         "Lampe, Motor oder Heizung", "Nutzenergie"],
        "Von links nach rechts im Bild."),
 ]})

# -------------------------------------------------- Kollektor, Solarzelle
b = "kollektor-solarzelle"
blaetter.append({
 "bild": b, "titel": "Sonnenkollektor und Solarzelle",
 "begriffe": ["Sonnenkollektor", "Solarzelle", "Lichtenergie",
              "thermische Energie", "elektrische Energie"],
 "items": [
  wort(1, b, "Warmes Wasser liefert der …", "Sonnenkollektor",
       "Die dunkle Platte nimmt das Licht auf."),
  wort(2, b, "Elektrischen Strom liefert die …", "Solarzelle",
       "Das Licht löst darin Elektronen."),
  wahl(1, b, "Im Sonnenkollektor wird Lichtenergie zu …", "thermischer Energie",
       ["elektrischer Energie", "Lageenergie", "chemischer Energie"],
       "Das Wasser wird warm."),
  wahl(2, b, "In der Solarzelle wird Lichtenergie zu …", "elektrischer Energie",
       ["thermischer Energie", "Lichtenergie", "Bewegungsenergie"],
       "Die Elektronen wandern durch den Draht."),
  wahl(3, b, "Beide nutzen …", "dieselbe Quelle",
       ["verschiedene Quellen", "nur Wärme", "nur Strom"],
       "Das Licht der Sonne."),
  wahl(4, b, "Für das Warmwasser im Haus eignet sich …", "der Sonnenkollektor",
       ["die Solarzelle", "die Batterie", "der Generator"],
       "Er liefert direkt Wärme."),
 ]})

kap = {"id": "nt-kap17", "fach": "Natur und Technik", "kapitel": 17,
       "titel": "Energieformen und Energieumwandlungen", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
