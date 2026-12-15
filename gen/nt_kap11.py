# -*- coding: utf-8 -*-
"""Baut nt/kapitel-11.json, «Ein Mensch entsteht».

Eigene Formulierungen zur Sache, auf den Zeichnungen von
gen/nt_bilder11.py aufgebaut. Die Zeigepunkte stammen aus
gen/nt_svg_punkte.py.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k11"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ------------------------------------------------------------ Keimzellen
b = "keimzellen"
blaetter.append({
 "bild": b, "titel": "Eizelle und Samenzelle",
 "begriffe": ["Eizelle", "Samenzelle", "Keimzelle", "Chromosomensatz",
              "Zellkern"],
 "items": [
  spot(1, b, "Zeige den Zellkern der Eizelle.", "Zellkern", 0.250, 0.417, 0.045,
       "Der innere Kreis."),
  spot(2, b, "Zeige das Mittelstück der Samenzelle.", "Mittelstück",
       0.660, 0.417, 0.03, "Zwischen Kopf und Schwanz."),
  wort(1, b, "Die grösste Zelle des Menschen ist die …", "Eizelle",
       "Rund 0,12 mm gross."),
  wort(2, b, "Wie viele Chromosomen trägt eine Keimzelle?", "23",
       "Der halbe Satz."),
  wort(3, b, "Zur Fortbewegung dient der Samenzelle der …", "Schwanz",
       "Die Kraft dafür liefert das Mittelstück."),
  wahl(1, b, "Nährstoffe trägt vor allem …", "die Eizelle",
       ["die Samenzelle", "keine der beiden", "das Mittelstück"],
       "Darum ist sie so viel grösser."),
  wahl(2, b, "Bei der Befruchtung hat die erste Zelle des Kindes …",
       "46 Chromosomen",
       ["23 Chromosomen", "92 Chromosomen", "keine Chromosomen"],
       "Zwei Hälften kommen zusammen."),
  wahl(3, b, "Das Geschlecht des Kindes entscheidet …", "die Samenzelle",
       ["die Eizelle", "die Gebärmutter", "der Zufall der Eizelle"],
       "Nur sie kann ein Y tragen."),
  wahl(4, b, "Von blossem Auge eben noch sichtbar ist …", "die Eizelle",
       ["die Samenzelle", "der Zellkern", "das Mittelstück"],
       "Die Samenzelle braucht ein Mikroskop."),
 ]})

# --------------------------------------------------- Menstruationszyklus
b = "menstruationszyklus"
blaetter.append({
 "bild": b, "titel": "Der Menstruationszyklus",
 "begriffe": ["Zyklus", "Menstruation", "Eisprung", "Gebärmutterschleimhaut",
              "Hormone"],
 "items": [
  spot(1, b, "Zeige die Eizelle beim Eisprung.", "Eisprung", 0.514, 0.363, 0.04,
       "In der Mitte des Zyklus."),
  wort(1, b, "Wie viele Tage dauert ein Zyklus etwa?", "28",
       "Von Frau zu Frau verschieden."),
  wort(2, b, "Am 14. Tag findet statt der …", "Eisprung",
       "Die Eizelle verlässt den Eierstock."),
  wahl(1, b, "Die Menstruation fällt auf …", "die Tage 1 bis 5",
       ["die Tage 10 bis 15", "die Tage 20 bis 25", "den ganzen Monat"],
       "Der Anfang des Zyklus."),
  wahl(2, b, "Befruchtungsfähig ist die Eizelle nach dem Eisprung …",
       "etwa einen Tag", ["etwa eine Woche", "etwa einen Monat",
        "bis zur nächsten Menstruation"],
       "Danach stirbt sie ab."),
  wahl(3, b, "Bleibt die Befruchtung aus, …", "löst sich die Schleimhaut",
       ["bleibt die Schleimhaut dick", "wächst die Schleimhaut weiter",
        "springt sofort eine neue Eizelle"],
       "Damit beginnt der Zyklus von vorne."),
  wahl(4, b, "Nach einer Befruchtung bleibt die Schleimhaut erhalten, weil …",
       "sich das Kind darin einnistet",
       ["sie nicht mehr wächst", "die Hormone fehlen",
        "der Eisprung ausbleibt"],
       "Sie ernährt den Keim in den ersten Tagen."),
  wahl(5, b, "Gesteuert wird der Zyklus von …", "Hormonen",
       ["Nerven", "Enzymen", "Muskeln"],
       "Botenstoffe im Blut."),
 ]})

# ----------------------------------------------------------- Befruchtung
b = "befruchtung"
blaetter.append({
 "bild": b, "titel": "Von der Befruchtung bis zur Einnistung",
 "begriffe": ["Eierstock", "Eileiter", "Gebärmutter", "Befruchtung",
              "Einnistung"],
 "items": [
  spot(1, b, "Zeige den Eierstock.", "Eierstock", 0.119, 0.490, 0.045,
       "Links, dort beginnt der Weg."),
  spot(2, b, "Zeige die Stelle der Einnistung.", "Einnistung", 0.585, 0.667, 0.04,
       "In der Wand der Gebärmutter."),
  wort(1, b, "Befruchtet wird die Eizelle im …", "Eileiter",
       "Nicht erst in der Gebärmutter."),
  wort(2, b, "Wie viele Samenzellen dringen in die Eizelle ein?", "1",
       "Eine einzige."),
  wahl(1, b, "Nach der Befruchtung wandert die Zelle …",
       "zur Gebärmutter und teilt sich dabei",
       ["zurück in den Eierstock", "in den Blutkreislauf",
        "ohne Teilung zur Gebärmutter"],
       "Aus einer Zelle werden zwei, vier, acht und mehr."),
  wahl(2, b, "Die Einnistung geschieht nach etwa …", "einer Woche",
       ["einer Stunde", "einem Tag", "einem Monat"],
       "Dann erreicht der Keim die Schleimhaut."),
  wahl(3, b, "Eingenistet wird in …", "die Gebärmutterschleimhaut",
       ["den Eileiter", "den Eierstock", "die Bauchhöhle"],
       "Dort ist der Keim versorgt."),
  reihe(1, b, "Bringe den Weg in die richtige Reihenfolge.",
        ["Eisprung", "Befruchtung im Eileiter", "erste Zellteilungen",
         "16 Zellen", "Einnistung in der Gebärmutter"],
        "Fünf nummerierte Stationen im Bild."),
 ]})

# -------------------------------------------------------- Schwangerschaft
b = "schwangerschaft"
blaetter.append({
 "bild": b, "titel": "Die Entwicklung im Mutterleib",
 "begriffe": ["Embryo", "Fötus", "Schwangerschaft", "Geburt"],
 "items": [
  spot(1, b, "Zeige die 9. Woche.", "9. Woche", 0.406, 0.353, 0.05,
       "Das zweite Bild von links."),
  spot(2, b, "Zeige die 40. Woche.", "40. Woche", 0.849, 0.353, 0.06,
       "Das grösste Bild."),
  wort(1, b, "Wie viele Wochen dauert eine Schwangerschaft etwa?", "40",
       "Gerechnet ab dem letzten Zyklusbeginn."),
  wort(2, b, "In den ersten acht Wochen heisst das werdende Kind …", "Embryo",
       "Danach heisst es Fötus."),
  wahl(1, b, "In der 4. Woche misst der Embryo etwa …", "5 mm",
       ["5 cm", "12 cm", "50 cm"],
       "Kleiner als ein Reiskorn."),
  wahl(2, b, "Arme, Beine, Finger und Zehen sind angelegt in der …", "9. Woche",
       ["4. Woche", "15. Woche", "40. Woche"],
       "Ab da heisst es Fötus."),
  wahl(3, b, "Bei der Geburt misst das Kind etwa …", "50 cm",
       ["12 cm", "30 cm", "70 cm"],
       "Und wiegt rund drei Kilogramm."),
  wahl(4, b, "Alkohol und Nikotin erreichen das Kind …", "über das Blut der Mutter",
       ["gar nicht", "nur über die Nahrung", "nur in den letzten Wochen"],
       "Darum schaden sie ihm."),
  reihe(1, b, "Bringe die Zeitpunkte in die richtige Reihenfolge.",
        ["4. Woche", "9. Woche", "15. Woche", "40. Woche"],
        "Von klein nach gross."),
 ]})

# ------------------------------------------------------------- Zwillinge
b = "zwillinge"
blaetter.append({
 "bild": b, "titel": "Zwillinge",
 "begriffe": ["zweieiige Zwillinge", "eineiige Zwillinge", "Erbgut"],
 "items": [
  spot(1, b, "Zeige die geteilte Zelle bei den eineiigen Zwillingen.",
       "die Zelle teilt sich", 0.736, 0.477, 0.04,
       "Rechts, zwischen Eizelle und den beiden Kindern."),
  wort(1, b, "Zwillinge mit gleichem Erbgut heissen …", "eineiig",
       "Sie stammen aus einer einzigen befruchteten Eizelle."),
  wahl(1, b, "Zweieiige Zwillinge entstehen, wenn …",
       "zwei Eizellen zugleich springen und beide befruchtet werden",
       ["eine Eizelle sich teilt", "zwei Samenzellen eine Eizelle befruchten",
        "die Eizelle zweimal springt"],
       "Zwei Eizellen, zwei Samenzellen."),
  wahl(2, b, "Eineiige Zwillinge haben …", "dasselbe Geschlecht",
       ["immer verschiedene Geschlechter", "verschiedenes Erbgut",
        "zwei verschiedene Väter"],
       "Ihr Erbgut ist gleich."),
  wahl(3, b, "Zweieiige Zwillinge sind einander …",
       "so ähnlich wie andere Geschwister",
       ["völlig gleich", "nie ähnlich", "immer gleich gross"],
       "Ihr Erbgut ist verschieden."),
  wahl(4, b, "Von allen Zwillingen sind zweieiig rund …", "zwei Drittel",
       ["ein Drittel", "die Hälfte", "ein Zehntel"],
       "Die Mehrheit."),
 ]})

# -------------------------------------------------------------- Plazenta
b = "plazenta"
blaetter.append({
 "bild": b, "titel": "Die Plazenta",
 "begriffe": ["Plazenta", "Nabelschnur", "Austausch", "Blutkreislauf"],
 "items": [
  spot(1, b, "Zeige das Blut der Mutter.", "Blut der Mutter", 0.274, 0.444, 0.07,
       "Die linke Seite."),
  spot(2, b, "Zeige die trennende Wand.", "trennende Wand", 0.500, 0.444, 0.025,
       "Der schmale Streifen in der Mitte."),
  wort(1, b, "Verbunden sind Kind und Plazenta durch die …", "Nabelschnur",
       "Ein Strang mit Blutgefässen."),
  wahl(1, b, "Zum Kind gelangen …", "Sauerstoff und Nährstoffe",
       ["Kohlenstoffdioxid und Abfall", "rote Blutkörperchen der Mutter",
        "ganze Zellen"],
       "In die andere Richtung geht der Abfall."),
  wahl(2, b, "Die beiden Blutkreisläufe …", "berühren sich nie",
       ["sind miteinander verbunden", "teilen dasselbe Blut",
        "wechseln sich ab"],
       "Ausgetauscht wird durch die Wand hindurch."),
  wahl(3, b, "Alkohol und Nikotin …", "gelangen zum Kind",
       ["bleiben bei der Mutter", "werden in der Plazenta zerstört",
        "schaden nur im letzten Monat"],
       "Sie nehmen denselben Weg wie die Nährstoffe."),
  wahl(4, b, "Abgegeben wird vom Kind an die Mutter …", "Kohlenstoffdioxid",
       ["Sauerstoff", "Nahrung", "Blut"],
       "Dazu kommt der übrige Abfall."),
 ]})

# ------------------------------------------------------------- Verhütung
b = "verhuetung"
blaetter.append({
 "bild": b, "titel": "Empfängnisverhütung",
 "begriffe": ["Verhütung", "Hormone", "Barriere", "Spirale", "Kondom"],
 "items": [
  spot(1, b, "Zeige die Gruppe der hormonellen Mittel.", "Hormone",
       0.196, 0.243, 0.07, "Links aussen."),
  wort(1, b, "Vor Krankheiten schützt allein das …", "Kondom",
       "Die anderen Mittel tun das nicht."),
  wahl(1, b, "Hormonelle Mittel verhindern …", "den Eisprung",
       ["die Einnistung", "das Eindringen der Samenzellen",
        "die Menstruation"],
       "Ohne Eizelle keine Befruchtung."),
  wahl(2, b, "Kondom und Diaphragma wirken als …", "Barriere",
       ["Hormon", "Spirale", "Medikament"],
       "Sie halten die Samenzellen zurück."),
  wahl(3, b, "Die Spirale liegt …", "in der Gebärmutter",
       ["im Eileiter", "im Eierstock", "unter der Haut"],
       "Sie verhindert die Einnistung."),
  wahl(4, b, "Sicher zu hundert Prozent ist …", "keines der Mittel",
       ["die Pille", "das Kondom", "die Spirale"],
       "Richtig angewendet schützen sie aber gut."),
  wahl(5, b, "Besprochen wird die Wahl des Mittels …", "mit der Ärztin oder dem Arzt",
       ["mit niemandem", "nur in der Schule", "mit der Apotheke allein"],
       "Jede Frau braucht etwas anderes."),
 ]})

kap = {"id": "nt-kap11", "fach": "Natur und Technik", "kapitel": 11,
       "titel": "Ein Mensch entsteht", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
