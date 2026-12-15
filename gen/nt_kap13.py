# -*- coding: utf-8 -*-
"""Baut nt/kapitel-13.json, «Kräfte und Bewegung».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Die Zeigepunkte stammen aus
gen/nt_svg_punkte.py.
"""
import json, os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k13"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ------------------------------------------------------ Wirkungen einer Kraft
b = "verformung"
blaetter.append({
 "bild": b, "titel": "Wirkungen einer Kraft",
 "begriffe": ["Kraft", "elastische Verformung", "plastische Verformung",
              "Federkraftmesser", "Newton"],
 "items": [
  spot(1, b, "Zeige den Ball, der durch die Kraft in Bewegung kommt.", "Bewegung ändern",
       0.226, 0.347, 0.06, "Links im Bild, die zweite Kugel."),
  wort(1, b, "Die Einheit der Kraft heisst …", "Newton",
       "Das Zeichen dafür ist N."),
  wort(2, b, "Eine Verformung, die nach dem Loslassen zurückgeht, heisst …",
       "elastisch", "So arbeitet die Feder im Kraftmesser."),
  wort(3, b, "Eine Verformung, die bleibt, heisst …", "plastisch",
       "Der Körper behält die neue Form."),
  wahl(1, b, "Kräfte selbst sind …", "nicht sichtbar",
       ["immer sichtbar", "nur im Dunkeln sichtbar", "als Pfeile sichtbar"],
       "Erkennbar sind nur ihre Wirkungen."),
  wahl(2, b, "Knetmasse wird eingedrückt und bleibt so. Das ist eine …",
       "plastische Verformung",
       ["elastische Verformung", "Bewegungsänderung", "Beschleunigung"],
       "Die Form bleibt auch ohne Kraft."),
  wahl(3, b, "Ein Gummiband wird gedehnt und schnellt zurück. Das ist eine …",
       "elastische Verformung",
       ["plastische Verformung", "Bewegungsänderung", "Reibung"],
       "Die alte Form kehrt zurück."),
  wahl(4, b, "Der Federkraftmesser nutzt …", "die elastische Verformung",
       ["die plastische Verformung", "die Masse der Feder",
        "die Reibung im Gehäuse"],
       "Je grösser die Kraft, desto weiter dehnt sich die Feder."),
  mehr(1, b, "Welche Wirkungen kann eine Kraft haben? Wähle alle aus.",
       ["einen Körper in Bewegung setzen", "einen Körper abbremsen",
        "einen Körper verformen"],
       ["die Masse eines Körpers vergrössern", "einen Körper unsichtbar machen"],
       "Drei Felder oben im Bild."),
 ]})

# ------------------------------------------------------ Weg-Zeit-Diagramm
b = "weg-zeit"
blaetter.append({
 "bild": b, "titel": "Das Weg-Zeit-Diagramm",
 "begriffe": ["gleichförmige Bewegung", "beschleunigte Bewegung",
              "Geschwindigkeit", "Weg-Zeit-Diagramm"],
 "items": [
  spot(1, b, "Zeige den Graphen der gleichförmigen Bewegung.",
       "gleichförmige Bewegung", 0.291, 0.377, 0.07,
       "Links, die Gerade."),
  spot(2, b, "Zeige den Graphen der beschleunigten Bewegung.",
       "beschleunigte Bewegung", 0.767, 0.377, 0.07,
       "Rechts, die immer steiler werdende Kurve."),
  wort(1, b, "Eine Bewegung mit in jeder Sekunde gleichem Weg heisst …",
       "gleichförmig", "Der Graph ist eine Gerade."),
  wort(2, b, "Der Weg geteilt durch die Zeit ergibt die …", "Geschwindigkeit",
       "Im Diagramm zeigt sie sich an der Steigung."),
  wahl(1, b, "Eine Gerade im Weg-Zeit-Diagramm bedeutet …",
       "gleichbleibende Geschwindigkeit",
       ["Stillstand", "immer schneller", "immer langsamer"],
       "In jeder Sekunde derselbe Weg."),
  wahl(2, b, "Je steiler der Graph, desto …", "grösser die Geschwindigkeit",
       ["kleiner die Geschwindigkeit", "länger die Zeit",
        "kleiner der Weg"],
       "Steigung und Geschwindigkeit gehören zusammen."),
  wahl(3, b, "Ein Velo fährt in 5 Sekunden 40 Meter. Seine Geschwindigkeit beträgt …",
       "8 m/s", ["5 m/s", "40 m/s", "200 m/s"],
       "Weg geteilt durch Zeit."),
  wahl(4, b, "Eine waagrechte Linie im Weg-Zeit-Diagramm bedeutet …",
       "der Körper steht still",
       ["der Körper fährt gleichmässig", "der Körper wird schneller",
        "der Körper fährt rückwärts"],
       "Der Weg nimmt nicht mehr zu."),
  wahl(5, b, "Bei der beschleunigten Bewegung wird der Weg in jeder Sekunde …",
       "länger", ["kürzer", "gleich lang", "null"],
       "Darum wird der Graph immer steiler."),
 ]})

# -------------------------------------------------- Masse und Gewichtskraft
b = "masse-gewichtskraft"
blaetter.append({
 "bild": b, "titel": "Masse und Gewichtskraft",
 "begriffe": ["Masse", "Gewichtskraft", "Balkenwaage", "Federkraftmesser",
              "Kilogramm", "Newton"],
 "items": [
  spot(1, b, "Zeige die Balkenwaage.", "Balkenwaage", 0.262, 0.330, 0.08,
       "Links im Bild, sie vergleicht zwei Massen."),
  spot(2, b, "Zeige den Federkraftmesser.", "Federkraftmesser", 0.738, 0.380, 0.08,
       "Rechts im Bild, er zeigt die Gewichtskraft an."),
  wort(1, b, "Gemessen wird die Masse in …", "Kilogramm",
       "Das Zeichen dafür ist kg."),
  wort(2, b, "Die Kraft, mit der die Erde an einer Masse zieht, heisst …",
       "Gewichtskraft", "Ihr Zeichen ist FG."),
  wahl(1, b, "Eine Masse von 1 kg hat auf der Erde eine Gewichtskraft von …",
       "10 N", ["1 N", "100 N", "1000 N"],
       "Je Kilogramm rund zehn Newton."),
  wahl(2, b, "Eine Gewichtskraft von 1 N entspricht auf der Erde einer Masse von …",
       "100 g", ["1 g", "10 g", "1 kg"],
       "Eine Tafel Schokolade wiegt ungefähr so viel."),
  wahl(3, b, "Auf dem Mond ist die Masse von 50 kg …", "weiterhin 50 kg",
       ["kleiner", "grösser", "null"],
       "Die Masse eines Körpers ändert sich nicht."),
  wahl(4, b, "Auf dem Mond ist die Gewichtskraft derselben Masse …", "kleiner",
       ["gleich gross", "grösser", "null"],
       "Der Mond zieht schwächer als die Erde."),
  wahl(5, b, "Ein Schüler hat eine Masse von 40 kg. Seine Gewichtskraft beträgt …",
       "400 N", ["40 N", "4 N", "4000 N"],
       "Masse mal zehn Newton je Kilogramm."),
  wahl(6, b, "Die Balkenwaage vergleicht …", "zwei Massen",
       ["zwei Kräfte", "Masse und Kraft", "zwei Volumen"],
       "Darum zeigt sie auch auf dem Mond dasselbe."),
 ]})

# ----------------------------------------------------------- Kraftpfeile
b = "kraftpfeile"
blaetter.append({
 "bild": b, "titel": "Kräfte als Pfeile",
 "begriffe": ["Kraftpfeil", "Angriffspunkt", "Gesamtkraft",
              "Kräfteparallelogramm", "Gleichgewicht"],
 "items": [
  spot(1, b, "Zeige die Gesamtkraft im Kräfteparallelogramm.", "Gesamtkraft",
       0.854, 0.353, 0.05, "Der grüne Pfeil in der Mitte."),
  wort(1, b, "Der Punkt, an dem die Kraft angreift, heisst …", "Angriffspunkt",
       "Dort beginnt der Pfeil."),
  wort(2, b, "Zwei Kräfte mit verschiedener Richtung ergeben zusammen die …",
       "Gesamtkraft", "Sie wird im Parallelogramm gefunden."),
  wahl(1, b, "Ein Kraftpfeil zeigt die Richtung, den Angriffspunkt und mit seiner Länge …",
       "den Betrag der Kraft",
       ["die Masse", "die Zeit", "die Geschwindigkeit"],
       "Alle Pfeile sind im selben Massstab gezeichnet."),
  wahl(2, b, "Zwei Kräfte in gleicher Richtung werden …", "addiert",
       ["subtrahiert", "multipliziert", "halbiert"],
       "30 N und 20 N ergeben 50 N."),
  wahl(3, b, "Kräfte in Gegenrichtung werden …", "subtrahiert",
       ["addiert", "multipliziert", "verdoppelt"],
       "40 N und 25 N ergeben 15 N."),
  wahl(4, b, "Liam und Hanna ziehen beide mit 50 N in entgegengesetzte Richtung. Die Gesamtkraft beträgt …",
       "0 N", ["50 N", "100 N", "25 N"],
       "Das Seil bewegt sich nicht."),
  wahl(5, b, "Zwei Kräfte heben sich auf. Das nennt man …", "Gleichgewicht",
       ["Beschleunigung", "Verformung", "Reibung"],
       "Die Gesamtkraft ist null."),
  wahl(6, b, "Zwei Kräfte von 30 N und 20 N ziehen in dieselbe Richtung. Zusammen ergeben sie …",
       "50 N", ["10 N", "25 N", "600 N"],
       "Gleiche Richtung: addieren."),
 ]})

# --------------------------------------------------- Rollen und Flaschenzug
b = "flaschenzug"
blaetter.append({
 "bild": b, "titel": "Rollen und Flaschenzüge",
 "begriffe": ["feste Rolle", "lose Rolle", "Flaschenzug", "Kraftweg",
              "Goldene Regel der Mechanik"],
 "items": [
  spot(1, b, "Zeige die feste Rolle.", "feste Rolle", 0.163, 0.211, 0.05,
       "Links oben, sie hängt fest."),
  spot(2, b, "Zeige die lose Rolle.", "lose Rolle", 0.477, 0.285, 0.05,
       "In der Mitte, sie hängt an der Last."),
  spot(3, b, "Zeige eine Rolle des Flaschenzugs.", "Flaschenzug", 0.779, 0.195, 0.05,
       "Rechts oben, dort hängen zwei Rollen nebeneinander."),
  wort(1, b, "Die feste Rolle ändert nur die …", "Richtung",
       "Die Zugkraft bleibt gleich gross."),
  wort(2, b, "Bei der losen Rolle halbiert sich die …", "Zugkraft",
       "Dafür verdoppelt sich der Kraftweg."),
  wahl(1, b, "Bei der festen Rolle gilt …", "F = FG",
       ["F = FG : 2", "F = FG : 4", "F = 2 FG"],
       "Gespart wird keine Kraft."),
  wahl(2, b, "Bei der losen Rolle tragen die Last …", "zwei Seilstücke",
       ["ein Seilstück", "vier Seilstücke", "kein Seilstück"],
       "Darum halbiert sich die Kraft."),
  wahl(3, b, "Im gezeichneten Flaschenzug tragen die Last vier Seilstücke. Die Zugkraft beträgt …",
       "ein Viertel der Gewichtskraft",
       ["die Hälfte der Gewichtskraft", "die ganze Gewichtskraft",
        "das Vierfache der Gewichtskraft"],
       "F = FG : 4."),
  wahl(4, b, "Die Goldene Regel der Mechanik sagt: Je mehr Kraft eine Maschine spart, …",
       "desto länger ist der Weg",
       ["desto kürzer ist der Weg", "desto mehr Arbeit wird gespart",
        "desto schwerer wird die Last"],
       "Gespart wird Kraft, nicht Arbeit."),
  wahl(5, b, "Eine Last von 200 N hängt an einer losen Rolle. Gezogen werden muss mit …",
       "100 N", ["200 N", "400 N", "50 N"],
       "Die Hälfte der Gewichtskraft."),
 ]})

# ----------------------------------------------------------- Federgesetz
b = "federgesetz"
blaetter.append({
 "bild": b, "titel": "Die Feder und das Kraft-Ausdehnungs-Diagramm",
 "begriffe": ["Ruhelage", "Ausdehnung", "Federgesetz", "Überlastung"],
 "items": [
  wort(1, b, "Die Lage der Feder ohne Last heisst …", "Ruhelage",
       "Von dort aus wird die Ausdehnung gemessen."),
  wort(2, b, "Mit 1 N dehnt sich die Feder um 2 cm. Mit 3 N dehnt sie sich um … cm.",
       "6", "Dreifache Kraft, dreifache Ausdehnung."),
  wahl(1, b, "Doppelte Kraft bedeutet bei der Feder …", "doppelte Ausdehnung",
       ["halbe Ausdehnung", "gleiche Ausdehnung", "vierfache Ausdehnung"],
       "Kraft und Ausdehnung wachsen im gleichen Verhältnis."),
  wahl(2, b, "Der Graph im Kraft-Ausdehnungs-Diagramm ist …", "eine Gerade",
       ["eine Kurve nach oben", "eine Kurve nach unten", "eine Treppe"],
       "Solange die Feder nicht überlastet wird."),
  wahl(3, b, "Wird die Feder überlastet, …", "gilt das Federgesetz nicht mehr",
       ["dehnt sie sich doppelt so stark", "wird sie steifer",
        "bleibt alles gleich"],
       "Sie wird dann bleibend verformt."),
  wahl(4, b, "Eine Feder dehnt sich mit 2 N um 4 cm. Mit 5 N dehnt sie sich um …",
       "10 cm", ["8 cm", "5 cm", "20 cm"],
       "Je Newton zwei Zentimeter."),
  wahl(5, b, "Der Federkraftmesser zeigt die Kraft in Newton, weil …",
       "die Ausdehnung der Feder der Kraft entspricht",
       ["die Feder schwer ist", "die Skala geraten ist",
        "die Feder sich plastisch verformt"],
       "Eine gleichmässige Ausdehnung lässt sich in eine Skala übersetzen."),
 ]})

# ----------------------------------------------------------- Hebelgesetz
b = "hebelgesetz"
blaetter.append({
 "bild": b, "titel": "Hebel und Hebelgesetz",
 "begriffe": ["Drehpunkt", "Kraftarm", "Lastarm", "zweiseitiger Hebel",
              "einseitiger Hebel", "Hebelgesetz"],
 "items": [
  spot(1, b, "Zeige den Drehpunkt der Schubkarre.", "Drehpunkt", 0.604, 0.371, 0.035,
       "Das Rad vorne."),
  spot(2, b, "Zeige die Last auf der Schubkarre.", "Last", 0.700, 0.275, 0.035,
       "Der Kasten über dem Rad."),
  wort(1, b, "Der Punkt, um den sich ein Hebel dreht, heisst …", "Drehpunkt",
       "Bei der Wippe liegt er in der Mitte."),
  wort(2, b, "Der Abstand vom Drehpunkt zur Kraft heisst …", "Kraftarm",
       "Beim Lastarm ist es der Abstand zur Last."),
  wahl(1, b, "Das Hebelgesetz lautet …",
       "Kraft mal Kraftarm gleich Last mal Lastarm",
       ["Kraft plus Kraftarm gleich Last plus Lastarm",
        "Kraft geteilt durch Kraftarm gleich Last",
        "Kraft gleich Last"],
       "2 N × 40 cm = 4 N × 20 cm."),
  wahl(2, b, "Bei der Wippe sitzt ein Kind mit 2 N in 40 cm Abstand. Das Gleichgewicht hält ein Kind mit 4 N in …",
       "20 cm Abstand", ["40 cm Abstand", "80 cm Abstand", "10 cm Abstand"],
       "Doppelte Kraft, halber Abstand."),
  wahl(3, b, "Die Wippe ist ein …", "zweiseitiger Hebel",
       ["einseitiger Hebel", "Flaschenzug", "Federkraftmesser"],
       "Kraft und Last liegen auf verschiedenen Seiten des Drehpunkts."),
  wahl(4, b, "Die Schubkarre ist ein …", "einseitiger Hebel",
       ["zweiseitiger Hebel", "Flaschenzug", "Rad"],
       "Kraft und Last liegen auf derselben Seite."),
  wahl(5, b, "Der Muskel am Ellenbogen muss viel Kraft aufbringen, weil …",
       "sein Kraftarm sehr kurz ist",
       ["die Last sehr leicht ist", "sein Kraftarm sehr lang ist",
        "der Drehpunkt fehlt"],
       "Kurzer Kraftarm, langer Lastarm."),
  wahl(6, b, "Mit einem längeren Kraftarm braucht man …", "weniger Kraft",
       ["mehr Kraft", "gleich viel Kraft", "keinen Drehpunkt"],
       "Darum sind Werkzeuggriffe lang."),
 ]})

kap = {"id": "nt-kap13", "fach": "Natur und Technik", "kapitel": 13,
       "titel": "Kräfte und Bewegung", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
