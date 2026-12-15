# -*- coding: utf-8 -*-
"""Baut nt/kapitel-19.json, «Evolution».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k19"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# --------------------------------------------------------------- Fossil
b = "fossil"
blaetter.append({
 "bild": b, "titel": "So entsteht ein Fossil",
 "begriffe": ["Fossil", "Sediment", "Versteinerung", "Erdzeitalter"],
 "items": [
  spot(1, b, "Zeige den Schritt, in dem das Sediment zudeckt.", "Sediment deckt zu",
       0.373, 0.611, 0.07, "Der zweite Schritt."),
  wort(1, b, "Reste oder Spuren von Lebewesen aus früheren Erdzeitaltern heissen …",
       "Fossilien", "Sie belegen die Evolution."),
  wort(2, b, "Im aargauischen Frick fand man ein Skelett des …", "Plateosauriers",
       "Ein Dinosaurier aus der Trias."),
  wahl(1, b, "Zu Stein werden die Knochen …", "unter Druck",
       ["durch Hitze allein", "durch Wind", "durch Sauerstoff"],
       "Das Sediment presst sie zusammen."),
  wahl(2, b, "Ans Licht kommt ein Fossil, wenn …", "Wind und Wasser das Gestein abtragen",
       ["das Tier stirbt", "Sediment sich darüberlegt",
        "der Druck steigt"],
       "Der letzte der vier Schritte."),
  wahl(3, b, "Fossilien zeigen …", "welche Arten wann gelebt haben",
       ["wie Tiere sich fühlten", "wie warm es war",
        "wie viele Tiere es gab"],
       "Darum ordnet man sie den Erdzeitaltern zu."),
  reihe(1, b, "Bringe die Entstehung eines Fossils in die richtige Reihenfolge.",
        ["das Tier stirbt und sinkt auf den Grund",
         "Sand und Schlamm decken es zu",
         "der Druck versteinert die Knochen",
         "Wind und Wasser legen das Fossil frei"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# ------------------------------------------------------------- Stammbaum
b = "stammbaum"
blaetter.append({
 "bild": b, "titel": "Der Stammbaum und seine Merkmale",
 "begriffe": ["Stammbaum", "Merkmal", "Wirbelsäule", "gemeinsamer Vorfahre"],
 "items": [
  spot(1, b, "Zeige das Merkmal Federn.", "Federn", 0.893, 0.404, 0.06,
       "Das jüngste Merkmal im Stammbaum."),
  spot(2, b, "Zeige das Merkmal Wirbelsäule als Innenskelett.", "Wirbelsäule",
       0.562, 0.704, 0.07, "Das älteste Merkmal im Stammbaum."),
  wort(1, b, "Das Merkmal, das Fische von den Krebsen trennt, ist die …",
       "Wirbelsäule", "Als Innenskelett."),
  wahl(1, b, "Jeder grüne Punkt steht für …", "ein neues Merkmal",
       ["eine neue Art", "ein Fossil", "ein Erdzeitalter"],
       "Alle Arten oberhalb davon tragen es."),
  wahl(2, b, "Das Ei mit fester Schale haben …", "Reptilien und Vögel",
       ["Fische und Amphibien", "nur die Vögel", "alle Wirbeltiere"],
       "Es steht im Stammbaum unter beiden."),
  wahl(3, b, "Vier Beine und eine Lunge kamen …", "nach der Wirbelsäule",
       ["vor der Wirbelsäule", "zugleich mit den Federn",
        "erst bei den Vögeln"],
       "Der Stammbaum liest sich von unten nach oben."),
  wahl(4, b, "Zwei Arten sind näher verwandt, wenn sie …",
       "mehr gemeinsame Merkmale teilen",
       ["gleich gross sind", "am selben Ort leben",
        "gleich aussehen"],
       "Der gemeinsame Vorfahre liegt dann näher."),
 ]})

# ------------------------------------------------------------- Homologie
b = "homologie"
blaetter.append({
 "bild": b, "titel": "Homologe Merkmale",
 "begriffe": ["Homologie", "Bauplan", "gemeinsamer Vorfahre", "Oberarm",
              "Unterarm", "Handwurzel"],
 "items": [
  spot(1, b, "Zeige den Flügel der Fledermaus.", "Fledermaus", 0.170, 0.707, 0.07,
       "Links aussen."),
  spot(2, b, "Zeige den Arm des Menschen.", "Mensch", 0.795, 0.707, 0.07,
       "Rechts aussen."),
  wort(1, b, "Gleicher Bauplan in anderer Form heisst …", "homolog",
       "Ein Hinweis auf einen gemeinsamen Vorfahren."),
  wahl(1, b, "Flügel, Vorderbein und Arm …", "haben denselben Grundbau",
       ["haben nichts gemeinsam", "bestehen aus demselben Stoff",
        "sind gleich lang"],
       "Oberarm, Unterarm, Handwurzel, Finger."),
  wahl(2, b, "Der Flügel der Fledermaus dient …", "zum Fliegen",
       ["zum Laufen", "zum Greifen", "zum Graben"],
       "Das Pferd läuft, der Mensch greift."),
  wahl(3, b, "Derselbe Bauplan in anderer Form spricht für …",
       "einen gemeinsamen Vorfahren",
       ["einen Zufall", "dieselbe Lebensweise",
        "denselben Lebensraum"],
       "Die Form folgte erst später der Aufgabe."),
  reihe(1, b, "Bringe die Knochen vom Rumpf zur Hand in die richtige Reihenfolge.",
        ["Oberarm", "Unterarm", "Handwurzel", "Finger und Mittelhand"],
        "Die Farben im Bild folgen derselben Reihe."),
 ]})

# ------------------------------------------------------------- Selektion
b = "selektion"
blaetter.append({
 "bild": b, "titel": "Vielfalt, Auslese, Vererbung",
 "begriffe": ["Vielfalt", "Mutation", "Rekombination", "Selektion",
              "Vererbung"],
 "items": [
  spot(1, b, "Zeige die Auslese.", "Auslese", 0.511, 0.584, 0.07,
       "Der mittlere der drei Schritte."),
  wort(1, b, "Die Ursachen der Vielfalt heissen Mutation und …", "Rekombination",
       "Neue Mischung des Erbguts."),
  wahl(1, b, "Die Unterschiede zwischen den Nachkommen sind …", "zufällig da",
       ["vom Tier gewollt", "vom Lebensraum gemacht",
        "immer gleich"],
       "Erst danach entscheidet der Lebensraum."),
  wahl(2, b, "Die längeren Hälse erreichen …", "die oberen Blätter der Akazie",
       ["mehr Wasser", "weniger Feinde", "kühlere Luft"],
       "Darum überleben sie Trockenzeiten eher."),
  wahl(3, b, "Der lange Hals der Giraffe entstand, weil …",
       "Tiere mit längerem Hals mehr Nachkommen hinterliessen",
       ["die Giraffen sich gestreckt haben",
        "die Giraffen ihn brauchten",
        "die Akazien höher wuchsen"],
       "Vererbt wird nur, was im Erbgut steht."),
  wahl(4, b, "Über viele Generationen wird …", "der Hals der ganzen Art länger",
       ["der Hals jedes einzelnen Tiers länger",
        "die Art kleiner", "die Vielfalt grösser"],
       "Die Art verändert sich, nicht das einzelne Tier."),
  reihe(1, b, "Bringe die drei Schritte in die richtige Reihenfolge.",
        ["Vielfalt unter den Nachkommen",
         "Auslese durch den Lebensraum",
         "Vererbung an die nächste Generation"],
        "Erst der Zufall, dann die Umwelt, dann das Erbgut."),
 ]})

# ------------------------------------------------------------- Artbildung
b = "artbildung"
blaetter.append({
 "bild": b, "titel": "Die Artbildung",
 "begriffe": ["Art", "Isolation", "Eiszeit", "Grünspecht", "Grauspecht"],
 "items": [
  spot(1, b, "Zeige den Schritt, in dem die Eiszeit die Gruppen trennt.",
       "Die Eiszeit trennt", 0.284, 0.163, 0.07, "Der zweite Schritt."),
  wort(1, b, "Die Trennung zweier Gruppen heisst …", "Isolation",
       "Hier durch die Gletscher."),
  wahl(1, b, "Zur selben Art gehört, wer …",
       "miteinander Nachkommen bekommt, die selbst fruchtbar sind",
       ["gleich aussieht", "am selben Ort lebt",
        "dasselbe frisst"],
       "Das ist der entscheidende Massstab."),
  wahl(2, b, "Zur Artbildung braucht es …", "Trennung und genug Zeit",
       ["nur Trennung", "nur Zeit", "nur andere Nahrung"],
       "Beides zusammen."),
  wahl(3, b, "Getrennte Gruppen entwickeln sich unterschiedlich, weil …",
       "Mutation und Rekombination zufällig wirken",
       ["sie es so wollen", "die Gletscher sie verändern",
        "sie sich erinnern"],
       "Dazu kommen andere Vorteile in jedem Lebensraum."),
  wahl(4, b, "Der Grünspecht sucht seine Nahrung …", "am Boden",
       ["nur an Stämmen", "in der Luft", "im Wasser"],
       "Der Grauspecht sucht Insekten auch an Stämmen."),
  reihe(1, b, "Bringe die Artbildung in die richtige Reihenfolge.",
        ["eine Art lebt in Mitteleuropa",
         "Gletscher trennen die Gruppen",
         "die Gruppen entwickeln sich getrennt",
         "zwei Arten treffen wieder aufeinander"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# ---------------------------------------------------- Stammbaum Wirbeltiere
b = "stammbaum-wirbeltiere"
blaetter.append({
 "bild": b, "titel": "Der Stammbaum der Wirbeltiere",
 "begriffe": ["Fische", "Lurche", "Kriechtiere", "Vögel", "Säugetiere"],
 "items": [
  spot(1, b, "Zeige die Kriechtiere.", "Kriechtiere", 0.459, 0.397, 0.06,
       "In der Mitte des Stammbaums."),
  spot(2, b, "Zeige die Säugetiere.", "Säugetiere", 0.823, 0.254, 0.06,
       "Rechts oben."),
  wort(1, b, "Das Merkmal der Fische heisst …", "Kiemen",
       "Damit atmen sie im Wasser."),
  wort(2, b, "Das Merkmal der Kriechtiere heisst …", "Hornschuppen",
       "Sie schützen vor dem Austrocknen."),
  wahl(1, b, "Die Larve im Wasser kennzeichnet die …", "Lurche",
       ["Fische", "Vögel", "Säugetiere"],
       "Die erwachsenen Tiere leben an Land."),
  wahl(2, b, "Haare und Milch kennzeichnen die …", "Säugetiere",
       ["Vögel", "Kriechtiere", "Lurche"],
       "Zwei Merkmale auf einmal."),
  wahl(3, b, "Die Punkte im Stammbaum sind …", "gemeinsame Vorfahren",
       ["einzelne Tiere", "Fossilien", "Erdzeitalter"],
       "Je weiter rechts, desto später."),
  wahl(4, b, "Vögel teilen mehr Merkmale mit den Kriechtieren als mit den …",
       "Fischen", ["Säugetieren", "Lurchen", "Krebsen"],
       "Der gemeinsame Vorfahre liegt näher."),
 ]})

# ---------------------------------------------------------- Darwinfinken
b = "darwinfinken"
blaetter.append({
 "bild": b, "titel": "Die Finken auf den Galapagos-Inseln",
 "begriffe": ["Anpassung", "Schnabelform", "Selektion", "Artbildung"],
 "items": [
  spot(1, b, "Zeige den Schnabel, der harte Samen knackt.", "kurz und kräftig",
       0.123, 0.577, 0.07, "Links aussen."),
  spot(2, b, "Zeige den Schnabel, der Insekten aus Spalten holt.", "lang und gerade",
       0.840, 0.577, 0.07, "Rechts aussen."),
  wort(1, b, "Alle diese Arten stammen ab von …", "einer einzigen Finkenart",
       "Sie kam vor langer Zeit auf die Inseln."),
  wahl(1, b, "Ein schlanker, spitzer Schnabel dient …", "zum Picken kleiner Insekten",
       ["zum Knacken harter Samen", "zum Fressen von Früchten",
        "zum Graben"],
       "Die Form passt zur Nahrung."),
  wahl(2, b, "Auf jeder Insel gab es …", "anderes Futter",
       ["dieselbe Nahrung", "keine Nahrung", "nur Samen"],
       "Darum setzten sich andere Schnäbel durch."),
  wahl(3, b, "Finken mit passendem Schnabel …", "hatten mehr Nachkommen",
       ["wurden grösser", "wanderten weiter",
        "veränderten ihren Schnabel im Leben"],
       "So verschob sich die Art über Generationen."),
 ]})

# --------------------------------------------------------- Lamarck, Darwin
b = "lamarck-darwin"
blaetter.append({
 "bild": b, "titel": "Lamarck und Darwin",
 "begriffe": ["Lamarck", "Darwin", "erworbene Eigenschaft", "Vererbung"],
 "items": [
  wort(1, b, "Erworbenes werde vererbt, dachte …", "Lamarck",
       "Er erklärte es so um 1800."),
  wahl(1, b, "Nach Lamarck wurde der Hals länger, weil …",
       "das Tier sich im Leben streckte",
       ["die Jungen verschieden waren",
        "längere Hälse mehr Nahrung fanden",
        "der Lebensraum sich änderte"],
       "Und die Jungen erbten den langen Hals."),
  wahl(2, b, "Nach Darwin sind die Tiere …", "von Geburt an verschieden",
       ["alle gleich", "vom Willen geformt",
        "durch Übung verändert"],
       "Der Lebensraum wählt danach aus."),
  wahl(3, b, "Heute gilt die Erklärung von …", "Darwin",
       ["Lamarck", "beiden zu gleichen Teilen", "keinem von beiden"],
       "Vererbt wird nur, was im Erbgut steht."),
  wahl(4, b, "Ein Gewichtheber bekommt durch Training starke Arme. Seine Kinder …",
       "erben diese Kraft nicht",
       ["erben diese Kraft", "erben sie zur Hälfte",
        "erben sie erst nach drei Generationen"],
       "Erworbenes wird nicht vererbt."),
 ]})

# --------------------------------------------------------- Archaeopteryx
b = "archaeopteryx"
blaetter.append({
 "bild": b, "titel": "Archaeopteryx",
 "begriffe": ["Archaeopteryx", "Brückentier", "Reptilienmerkmal",
              "Vogelmerkmal"],
 "items": [
  spot(1, b, "Zeige die Zähne im Kiefer.", "Zähne im Kiefer", 0.645, 0.417, 0.05,
       "Ein Merkmal der Reptilien."),
  spot(2, b, "Zeige die Federn an Flügel und Schwanz.", "Federn", 0.312, 0.159, 0.06,
       "Ein Merkmal der Vögel."),
  wort(1, b, "Das Alter des Fossils beträgt rund … Millionen Jahre.", "150",
       "Aus dem Jura."),
  wahl(1, b, "Die lange Schwanzwirbelsäule ist ein Merkmal der …", "Reptilien",
       ["Vögel", "Säugetiere", "Lurche"],
       "Im Bild mit R gekennzeichnet."),
  wahl(2, b, "Der Fuss mit Krallen wie bei Vögeln ist ein Merkmal der …", "Vögel",
       ["Reptilien", "Fische", "Säugetiere"],
       "Im Bild mit V gekennzeichnet."),
  wahl(3, b, "Archaeopteryx zeigt, dass die Vögel …",
       "von Reptilien abstammen",
       ["von Säugetieren abstammen", "keine Vorfahren haben",
        "zuerst da waren"],
       "Er trägt Merkmale beider Gruppen."),
  mehr(1, b, "Welche Merkmale der Reptilien trägt Archaeopteryx? Wähle alle aus.",
       ["Zähne im Kiefer", "Krallen am Flügel", "lange Schwanzwirbelsäule"],
       ["Federn", "Fuss mit Krallen wie bei Vögeln"],
       "Die mit R gekennzeichneten Stellen."),
 ]})

kap = {"id": "nt-kap19", "fach": "Natur und Technik", "kapitel": 19,
       "titel": "Evolution", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
