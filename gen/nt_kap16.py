# -*- coding: utf-8 -*-
"""Baut nt/kapitel-16.json, «Vernetzte Lebensräume».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Das Kapitel führt im Lehrmittel
neben den Lebensräumen auch das Schalenmodell, die Ionen und die Salze.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k16"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ---------------------------------------------------------- Schalenmodell
b = "schalenmodell"
blaetter.append({
 "bild": b, "titel": "Das Schalenmodell",
 "begriffe": ["Schale", "Aussenelektron", "Atomkern", "Edelgaszustand"],
 "items": [
  spot(1, b, "Zeige das Natrium-Atom.", "Natrium", 0.696, 0.400, 0.06,
       "Das Elementsymbol lautet Na."),
  spot(2, b, "Zeige das Helium-Atom.", "Helium", 0.311, 0.400, 0.06,
       "Das zweite Atom von links."),
  wort(1, b, "Die Elektronen der äussersten Schale heissen …", "Aussenelektronen",
       "Sie bestimmen das chemische Verhalten."),
  wort(2, b, "Wie viele Elektronen hat Wasserstoff?", "1",
       "Das einfachste Atom."),
  wahl(1, b, "Auf der ersten Schale haben Platz …", "zwei Elektronen",
       ["acht Elektronen", "ein Elektron", "achtzehn Elektronen"],
       "Helium füllt sie ganz."),
  wahl(2, b, "Auf der zweiten Schale haben Platz …", "acht Elektronen",
       ["zwei Elektronen", "vier Elektronen", "achtzehn Elektronen"],
       "Darum ist die Achterregel so wichtig."),
  wahl(3, b, "Natrium hat … Aussenelektron.", "ein",
       ["zwei", "sieben", "acht"],
       "Es gibt es leicht ab."),
  wahl(4, b, "Atome sind besonders stabil, wenn die äusserste Schale …",
       "voll besetzt ist",
       ["leer ist", "ein Elektron trägt", "halb besetzt ist"],
       "Die Edelgase sind darum reaktionsträge."),
 ]})

# ---------------------------------------------------------- Ionenbildung
b = "ionenbildung"
blaetter.append({
 "bild": b, "titel": "Die Ionenbildung",
 "begriffe": ["Ion", "Kation", "Anion", "Elektronenübertragung"],
 "items": [
  spot(1, b, "Zeige das Natrium-Ion nach der Reaktion.", "Natrium-Ion",
       0.266, 0.727, 0.06, "Unten links, nach der Abgabe des Elektrons."),
  spot(2, b, "Zeige das Chlor-Atom vor der Reaktion.", "Chlor-Atom",
       0.734, 0.322, 0.06, "Oben rechts."),
  wort(1, b, "Ein positiv geladenes Ion heisst …", "Kation",
       "Es hat Elektronen abgegeben."),
  wort(2, b, "Ein negativ geladenes Ion heisst …", "Anion",
       "Es hat Elektronen aufgenommen."),
  wort(3, b, "Wie viele Aussenelektronen hat ein Chlor-Atom?", "7",
       "Eines fehlt ihm zur vollen Schale."),
  wahl(1, b, "Natrium gibt bei der Reaktion …", "ein Elektron ab",
       ["ein Elektron auf", "sieben Elektronen ab", "ein Proton ab"],
       "Danach ist seine äusserste Schale voll."),
  wahl(2, b, "Das Natrium-Ion trägt die Ladung …", "+",
       ["−", "++", "keine"],
       "Elf Protonen, aber nur zehn Elektronen."),
  wahl(3, b, "Nach der Reaktion haben beide Teilchen …", "acht Aussenelektronen",
       ["sieben Aussenelektronen", "ein Aussenelektron",
        "keine Aussenelektronen"],
       "Beide erreichen den stabilen Zustand."),
  wahl(4, b, "Kation und Anion ziehen sich an, weil sie …",
       "verschieden geladen sind",
       ["gleich geladen sind", "gleich gross sind",
        "beide ungeladen sind"],
       "Ungleiche Ladungen ziehen sich an."),
 ]})

# ----------------------------------------------------------- Ionengitter
b = "ionengitter"
blaetter.append({
 "bild": b, "titel": "Das Ionengitter",
 "begriffe": ["Ionengitter", "Ionenbindung", "Kristall", "Natriumchlorid"],
 "items": [
  spot(1, b, "Zeige ein Natrium-Ion im Schnitt durch das Gitter.", "Na+",
       0.182, 0.268, 0.025, "Links im Gitter, eines der helleren Teilchen."),
  spot(2, b, "Zeige ein Chlorid-Ion im Schnitt durch das Gitter.", "Cl−",
       0.244, 0.270, 0.025, "Links im Gitter, eines der dunkleren Teilchen."),
  wort(1, b, "Die anziehenden Kräfte im Gitter heissen …", "Ionenbindung",
       "Sie halten den Kristall zusammen."),
  wort(2, b, "Die Formel von Kochsalz lautet …", "NaCl",
       "Sie gibt nur das Zahlenverhältnis an."),
  wahl(1, b, "Jedes Ion im Gitter ist umgeben …", "von Ionen der anderen Ladung",
       ["von Ionen der gleichen Ladung", "von Molekülen", "von Elektronen"],
       "So gleichen sich die Ladungen aus."),
  wahl(2, b, "Natrium und Chlor bilden …", "keine Moleküle",
       ["zweiatomige Moleküle", "lange Ketten", "Gase"],
       "Im Salz gibt es nur das Gitter."),
  wahl(3, b, "Die kleinste Einheit des Gitters ist ein …", "Würfel",
       ["Dreieck", "Sechseck", "Ring"],
       "Darum sind Kochsalz-Kristalle würfelförmig."),
  wahl(4, b, "Salze sind bei Zimmertemperatur …", "fest",
       ["flüssig", "gasförmig", "weich"],
       "Die Ionenbindung ist sehr stark."),
 ]})

# ------------------------------------------------------ Nährstoffkreislauf
b = "naehrstoffkreislauf"
blaetter.append({
 "bild": b, "titel": "Der Nährstoffkreislauf im Wald",
 "begriffe": ["Erzeuger", "Verbraucher", "Zersetzer", "Humus",
              "Fotosynthese"],
 "items": [
  spot(1, b, "Zeige die Erzeuger.", "Erzeuger", 0.245, 0.331, 0.07,
       "Links oben: die Pflanzen."),
  spot(2, b, "Zeige die Zersetzer.", "Zersetzer", 0.755, 0.722, 0.07,
       "Rechts unten: Würmer, Pilze und Bakterien."),
  wort(1, b, "Organische Stoffe bauen auf die …", "Erzeuger",
       "Die Pflanzen, mit Hilfe des Lichts."),
  wort(2, b, "Abgebaut werden tote Reste von den …", "Zersetzern",
       "Würmer, Schnecken, Asseln, Pilze und Bakterien."),
  wahl(1, b, "Die Pflanzen brauchen für die Fotosynthese …",
       "Kohlenstoffdioxid, Wasser und Mineralstoffe",
       ["Sauerstoff und Zucker", "nur Wasser", "Kot und tote Reste"],
       "Dazu kommt das Licht der Sonne."),
  wahl(2, b, "Ohne das Licht der Sonne …", "stünde der Kreislauf still",
       ["liefe der Kreislauf schneller", "änderte sich nichts",
        "gäbe es mehr Zersetzer"],
       "Sie treibt die Fotosynthese an."),
  wahl(3, b, "Die Tiere nehmen die organischen Stoffe auf …", "als Nahrung",
       ["über die Wurzeln", "aus dem Gestein", "aus der Luft"],
       "Erstverbraucher, Zweitverbraucher, Endverbraucher."),
  wahl(4, b, "Aus dem Abbau entstehen …", "anorganische Stoffe für den Boden",
       ["organische Stoffe für die Tiere", "Licht", "Sauerstoff"],
       "Die Pflanzen nehmen sie über die Wurzeln wieder auf."),
  reihe(1, b, "Bringe den Kreislauf in die richtige Reihenfolge.",
        ["die Pflanzen bauen organische Stoffe auf",
         "die Tiere fressen die Pflanzen",
         "Kot und tote Reste gelangen in den Boden",
         "die Zersetzer bauen sie ab",
         "die Mineralstoffe gehen über die Wurzeln zurück in die Pflanze"],
        "Erzeuger, Verbraucher, Zersetzer, Boden."),
 ]})

# ------------------------------------------------------------ Bodenprofil
b = "bodenprofil"
blaetter.append({
 "bild": b, "titel": "Boden und Bodenarten",
 "begriffe": ["A-Horizont", "B-Horizont", "C-Horizont", "Sand", "Ton",
              "Lehm", "Humus"],
 "items": [
  spot(1, b, "Zeige den Sand.", "Sand", 0.198, 0.850, 0.07,
       "Links unten bei den drei Bodenarten."),
  spot(2, b, "Zeige den Lehm.", "Lehm", 0.802, 0.850, 0.07,
       "Rechts unten, das Gemisch."),
  wort(1, b, "Die abgestorbenen Reste im obersten Horizont heissen …", "Humus",
       "Sie machen den Boden dunkel und fruchtbar."),
  wahl(1, b, "Grobe Körner und schnell versickerndes Wasser kennzeichnen den …",
       "Sand", ["Ton", "Lehm", "Humus"],
       "Wenig Mineralstoffe."),
  wahl(2, b, "Mikroskopisch kleine Körner und gute Wasserspeicherung kennzeichnen den …",
       "Ton", ["Sand", "Lehm", "Kies"],
       "Er hält das Wasser fest."),
  wahl(3, b, "Für Pflanzen am günstigsten ist …", "Lehm",
       ["reiner Sand", "reiner Ton", "blankes Gestein"],
       "Er speichert Wasser und lässt genug Luft an die Wurzeln."),
  wahl(4, b, "Der unterste Horizont C besteht aus …", "dem Gestein",
       ["Humus", "Ton", "Wurzeln"],
       "Aus ihm sind die oberen Horizonte entstanden."),
  wahl(5, b, "Kalk schützt den Boden davor, …", "zu sauer zu werden",
       ["zu trocken zu werden", "zu nass zu werden",
        "zu warm zu werden"],
       "Der pH-Wert bleibt im guten Bereich."),
  reihe(1, b, "Bringe die Horizonte von oben nach unten in die richtige Reihenfolge.",
        ["A-Horizont mit Humus", "B-Horizont", "C-Horizont mit dem Gestein"],
        "Oben das Leben, unten der Fels."),
 ]})

# ------------------------------------------------------- Nahrungsnetz Wald
b = "nahrungsnetz-wald"
blaetter.append({
 "bild": b, "titel": "Nahrungsketten und Nahrungsnetz",
 "begriffe": ["Nahrungskette", "Nahrungsnetz", "Erstverbraucher",
              "Zweitverbraucher", "Endverbraucher", "Zersetzer"],
 "items": [
  spot(1, b, "Zeige den Sperber.", "Sperber", 0.379, 0.271, 0.06,
       "Ganz oben im Netz."),
  spot(2, b, "Zeige die Maus.", "Maus", 0.388, 0.660, 0.06,
       "In der unteren Reihe der Tiere."),
  spot(3, b, "Zeige die Pilze und Würmer.", "Pilze und Würmer", 0.795, 0.757, 0.07,
       "Rechts unten."),
  wort(1, b, "Die Pflanzen am Anfang jeder Kette heissen …", "Erzeuger",
       "Sie bauen die organischen Stoffe auf."),
  wort(2, b, "Pflanzenfresser wie die Raupe heissen …", "Erstverbraucher",
       "Sie fressen die Erzeuger."),
  wahl(1, b, "Der Specht frisst die Raupe. Er ist damit …", "Zweitverbraucher",
       ["Erstverbraucher", "Erzeuger", "Zersetzer"],
       "Er frisst einen Pflanzenfresser."),
  wahl(2, b, "Viele verbundene Nahrungsketten ergeben ein …", "Nahrungsnetz",
       ["Ökosystem", "Bodenprofil", "Kreislauf"],
       "Darum hängen alle Arten zusammen."),
  wahl(3, b, "Verschwinden die Mäuse, so …", "fehlt dem Fuchs ein Teil seiner Nahrung",
       ["ändert sich nichts", "gibt es mehr Raupen",
        "sterben die Bäume sofort"],
       "Im Netz wirkt jede Veränderung weiter."),
  wahl(4, b, "Am Ende jeder Kette stehen die …", "Zersetzer",
       ["Erzeuger", "Erstverbraucher", "Sperber"],
       "Sie bauen die toten Reste ab."),
  reihe(1, b, "Bringe eine Nahrungskette aus dem Bild in die richtige Reihenfolge.",
        ["Baum und Strauch", "Raupe", "Specht", "Sperber"],
        "Von der Pflanze zum Greifvogel."),
 ]})

# ------------------------------------------------------- Ökosystem-Begriffe
b = "oekosystem-begriffe"
blaetter.append({
 "bild": b, "titel": "Lebensraum und Lebensgemeinschaft",
 "begriffe": ["Lebensraum", "Lebensgemeinschaft", "Ökosystem"],
 "items": [
  wort(1, b, "Boden, Wasser, Licht, Wärme und Luft bilden den …", "Lebensraum",
       "Die unbelebten Bedingungen."),
  wort(2, b, "Pflanzen, Tiere, Pilze und Bakterien bilden die …",
       "Lebensgemeinschaft", "Alle Lebewesen eines Orts."),
  wort(3, b, "Lebensraum und Lebensgemeinschaft zusammen ergeben das …",
       "Ökosystem", "Die beiden Teile im Bild mit einem Pluszeichen."),
  wahl(1, b, "Zum Lebensraum gehört …", "das Licht",
       ["der Specht", "der Pilz", "das Bakterium"],
       "Nur Unbelebtes."),
  wahl(2, b, "Zur Lebensgemeinschaft gehören …", "die Bakterien",
       ["das Gestein", "die Wärme", "die Luft"],
       "Nur Lebewesen."),
  wahl(3, b, "Ein Waldstück mit allen Lebewesen und Bedingungen ist ein …",
       "Ökosystem", ["Lebensraum allein", "Nahrungsnetz",
        "Bodenprofil"],
       "Beides zusammen."),
  mehr(1, b, "Was gehört zum Lebensraum? Wähle alle aus.",
       ["Boden und Gestein", "Wasser", "Licht und Wärme", "Luft"],
       ["Pflanzen", "Pilze"],
       "Die vier Felder auf der linken Seite."),
 ]})

kap = {"id": "nt-kap16", "fach": "Natur und Technik", "kapitel": 16,
       "titel": "Vernetzte Lebensräume", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
