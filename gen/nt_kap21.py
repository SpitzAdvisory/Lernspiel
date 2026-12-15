# -*- coding: utf-8 -*-
"""Baut nt/kapitel-21.json, «Genetik und Gentechnik».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k21"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ------------------------------------------------------------ Zelle, DNA
b = "zelle-dna"
blaetter.append({
 "bild": b, "titel": "Von der Zelle zur DNA",
 "begriffe": ["Zelle", "Zellkern", "Chromosom", "DNA", "Gen"],
 "items": [
  spot(1, b, "Zeige das Chromosom.", "Chromosom", 0.603, 0.758, 0.07,
       "Die dritte Stufe der Vergrösserung."),
  spot(2, b, "Zeige die DNA.", "DNA", 0.846, 0.758, 0.07,
       "Die letzte Stufe, ganz rechts."),
  wort(1, b, "Ein Abschnitt der DNA, der ein Merkmal bestimmt, heisst …", "Gen",
       "Zum Beispiel die Blütenfarbe."),
  wort(2, b, "Die Chromosomen liegen im …", "Zellkern",
       "Dort ist das Erbgut verwahrt."),
  wahl(1, b, "Ein Chromosom ist …", "aufgewickelte DNA",
       ["ein Zellkern", "ein Gen", "ein Eiweiss"],
       "So findet der lange Faden Platz."),
  wahl(2, b, "Die DNA trägt …", "die Gene",
       ["den Zellkern", "die Chromatiden", "die Zellmembran"],
       "Sie ist der Träger der Erbinformation."),
  reihe(1, b, "Bringe die vier Stufen von gross nach klein in die richtige Reihenfolge.",
        ["Zelle", "Zellkern", "Chromosom", "DNA"],
        "Von links nach rechts im Bild."),
 ]})

# ----------------------------------------------------------- DNA-Aufbau
b = "dna-aufbau"
blaetter.append({
 "bild": b, "titel": "Der Aufbau der DNA",
 "begriffe": ["Doppelhelix", "Base", "Basenpaar", "Wasserstoffbrücke",
              "Zucker und Phosphat"],
 "items": [
  spot(1, b, "Zeige die Wasserstoffbrücken.", "Wasserstoffbrücken",
       0.700, 0.612, 0.06, "Sie halten die beiden Stränge zusammen."),
  wort(1, b, "Die Form der DNA heisst …", "Doppelhelix",
       "Eine verdrehte Strickleiter."),
  wort(2, b, "Die Base A passt immer zu …", "T",
       "Und G immer zu C."),
  wahl(1, b, "Die Holme der Strickleiter bestehen aus …", "Zucker und Phosphat",
       ["Basen", "Eiweissen", "Wasserstoffbrücken"],
       "Die Basen bilden die Sprossen."),
  wahl(2, b, "A und T werden gehalten von …", "zwei Brücken",
       ["drei Brücken", "einer Brücke", "vier Brücken"],
       "G und C halten drei."),
  wahl(3, b, "Aus einem Strang lässt sich der andere ablesen, weil …",
       "die Basen nur paarweise passen",
       ["beide Stränge gleich sind", "die DNA sich dreht",
        "die Brücken fehlen"],
       "Darum lässt sich die DNA verdoppeln."),
  wahl(4, b, "Steht auf einem Strang GATC, so lautet der andere …", "CTAG",
       ["GATC", "TAGC", "ACTG"],
       "Jede Base durch ihre Partnerin ersetzen."),
 ]})

# ------------------------------------------------------------ Chromosom
b = "chromosom"
blaetter.append({
 "bild": b, "titel": "Der Bau eines Chromosoms",
 "begriffe": ["Chromatide", "Schwesterchromatide", "Centromer",
              "Einzelchromosom", "Doppelchromosom"],
 "items": [
  spot(1, b, "Zeige das Centromer.", "Centromer", 0.780, 0.332, 0.05,
       "Die Stelle, an der die Chromatiden zusammenhängen."),
  spot(2, b, "Zeige das Einzelchromosom.", "Einzelchromosom", 0.190, 0.696, 0.07,
       "Links, vor der Verdopplung."),
  wort(1, b, "Die beiden gleichen Hälften heissen …", "Schwesterchromatiden",
       "Sie entstehen bei der Verdopplung."),
  wahl(1, b, "Vor jeder Zellteilung …", "verdoppelt sich die DNA",
       ["halbiert sich die DNA", "bleibt die DNA gleich",
        "zerfällt das Chromosom"],
       "Aus einem Chromatid werden zwei."),
  wahl(2, b, "Das Centromer …", "hält die Chromatiden zusammen",
       ["trennt sie sofort", "trägt die Gene",
        "bildet die Kernmembran"],
       "Bis sie getrennt werden."),
  wahl(3, b, "Ein Doppelchromosom besteht aus …", "zwei Chromatiden",
       ["einem Chromatid", "vier Chromatiden", "zwei Chromosomen"],
       "Darum der Name."),
 ]})

# ---------------------------------------------------------------- Mitose
b = "mitose"
blaetter.append({
 "bild": b, "titel": "Die Mitose",
 "begriffe": ["Interphase", "Prophase", "Metaphase", "Anaphase",
              "Telophase", "Tochterzelle"],
 "items": [
  spot(1, b, "Zeige die Metaphase.", "Metaphase", 0.553, 0.539, 0.07,
       "Der dritte Schritt."),
  wort(1, b, "In der … verdoppelt sich die DNA.", "Interphase",
       "Der erste Schritt."),
  wahl(1, b, "In der Prophase …", "werden die Chromosomen sichtbar",
       ["teilt sich die Zelle", "ordnen sich die Chromosomen in der Mitte",
        "verdoppelt sich die DNA"],
       "Die Kernmembran löst sich auf."),
  wahl(2, b, "In der Metaphase ordnen sich die Chromosomen …", "in der Mitte an",
       ["an den Polen", "ausserhalb der Zelle", "im Zellkern"],
       "Bereit zur Trennung."),
  wahl(3, b, "Beide Tochterzellen erhalten …",
       "denselben Chromosomensatz wie die Zelle vorher",
       ["den halben Satz", "einen doppelten Satz",
        "verschiedene Sätze"],
       "Darum sind sie gleich."),
  wahl(4, b, "Die Mitose dient dazu, dass …",
       "der Körper wächst und verbrauchte Zellen ersetzt",
       ["Keimzellen entstehen", "der Satz halbiert wird",
        "Mutationen entstehen"],
       "Zwei gleiche Zellen aus einer."),
  reihe(1, b, "Bringe die Mitose in die richtige Reihenfolge.",
        ["Interphase", "Prophase", "Metaphase", "Ana- und Telophase"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# ---------------------------------------------------------------- Meiose
b = "meiose"
blaetter.append({
 "bild": b, "titel": "Die Meiose",
 "begriffe": ["Keimzelle", "Reifeteilung", "Chromosomensatz", "Befruchtung"],
 "items": [
  spot(1, b, "Zeige die erste Reifeteilung.", "Erste Reifeteilung",
       0.568, 0.493, 0.07, "Der dritte Schritt."),
  wort(1, b, "Wie viele Chromosomen hat eine Körperzelle des Menschen?", "46",
       "Eine Keimzelle hat die Hälfte."),
  wort(2, b, "Wie viele Chromosomen hat eine Keimzelle des Menschen?", "23",
       "Der Satz ist halbiert."),
  wahl(1, b, "Aus einer Zelle entstehen bei der Meiose …", "vier Keimzellen",
       ["zwei Keimzellen", "acht Keimzellen", "eine Keimzelle"],
       "Zwei Teilungen nacheinander."),
  wahl(2, b, "In der ersten Reifeteilung bekommt jede Zelle …",
       "aus jedem Paar ein Chromosom",
       ["beide Chromosomen des Paars", "nur Chromatiden",
        "keinen vollständigen Satz"],
       "Damit ist der Satz halbiert."),
  wahl(3, b, "Bei der Befruchtung …", "ist der Satz wieder vollständig",
       ["halbiert sich der Satz erneut", "verdoppelt sich der Satz",
        "gehen Chromosomen verloren"],
       "Zwei Keimzellen kommen zusammen."),
  wahl(4, b, "Von jedem Chromosomen-Paar stammt …",
       "eines vom Vater und eines von der Mutter",
       ["beides vom Vater", "beides von der Mutter",
        "keines von den Eltern"],
       "Darum ähnelt ein Kind beiden."),
  reihe(1, b, "Bringe die Meiose in die richtige Reihenfolge.",
        ["die DNA verdoppelt sich",
         "die gleichartigen Chromosomen paaren sich",
         "die erste Reifeteilung halbiert den Satz",
         "die zweite Reifeteilung trennt die Chromatiden"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# ------------------------------------------------------- Erste Mendelregel
b = "mendel1"
blaetter.append({
 "bild": b, "titel": "Die erste Mendel'sche Regel",
 "begriffe": ["Allel", "dominant", "rezessiv", "reinerbig", "mischerbig",
              "F1-Generation"],
 "items": [
  spot(1, b, "Zeige die reinerbig rote Pflanze der P-Generation.", "BB",
       0.233, 0.298, 0.06, "Links oben."),
  wort(1, b, "Ein Allel, das sich durchsetzt, heisst …", "dominant",
       "Hier das B für rot blühend."),
  wort(2, b, "Ein Allel, das verdeckt bleibt, heisst …", "rezessiv",
       "Hier das b für weiss blühend."),
  wahl(1, b, "Kreuzt man BB mit bb, so tragen alle Nachkommen …", "Bb",
       ["BB", "bb", "je zur Hälfte BB und bb"],
       "Je ein Allel von jedem Elternteil."),
  wahl(2, b, "Die Nachkommen der F1-Generation blühen …", "alle rot",
       ["alle weiss", "halb rot, halb weiss",
        "rosa"],
       "Das dominante Allel setzt sich durch."),
  wahl(3, b, "Pflanzen mit Bb heissen …", "mischerbig",
       ["reinerbig", "dominant", "rezessiv"],
       "Zwei verschiedene Allele."),
  wahl(4, b, "Die erste Regel heisst auch …", "Uniformitätsregel",
       ["Spaltungsregel", "Unabhängigkeitsregel",
        "Rückkreuzungsregel"],
       "Alle Nachkommen sehen gleich aus."),
 ]})

# ------------------------------------------------------ Zweite Mendelregel
b = "mendel2"
blaetter.append({
 "bild": b, "titel": "Die zweite Mendel'sche Regel",
 "begriffe": ["Spaltungsregel", "F2-Generation", "Zahlenverhältnis"],
 "items": [
  wort(1, b, "Kreuzt man Bb mit Bb, so beträgt das Verhältnis rot zu weiss …",
       "3 zu 1", "Drei von vier Feldern blühen rot."),
  wahl(1, b, "In der F2-Generation treten auf …", "BB, Bb und bb",
       ["nur Bb", "nur BB", "nur bb"],
       "Die Allele spalten sich wieder auf."),
  wahl(2, b, "Weiss blühen die Pflanzen mit …", "bb",
       ["BB", "Bb", "BB und Bb"],
       "Nur wenn kein dominantes Allel da ist."),
  wahl(3, b, "Das Verhältnis der Erbanlagen in der F2-Generation lautet …",
       "1 BB zu 2 Bb zu 1 bb",
       ["1 zu 1", "3 BB zu 1 bb", "2 zu 2"],
       "Vier Felder im Kreuzungsschema."),
  wahl(4, b, "Die zweite Regel heisst auch …", "Spaltungsregel",
       ["Uniformitätsregel", "Unabhängigkeitsregel",
        "Dominanzregel"],
       "Die Merkmale spalten sich wieder auf."),
 ]})

# ----------------------------------------------------------- Rückkreuzung
b = "rueckkreuzung"
blaetter.append({
 "bild": b, "titel": "Die Rückkreuzung",
 "begriffe": ["Rückkreuzung", "Testpflanze", "reinerbig", "mischerbig"],
 "items": [
  wort(1, b, "Gekreuzt wird die Testpflanze mit einer reinerbig … Pflanze.",
       "weissen", "Mit bb."),
  wahl(1, b, "Blüht die Hälfte der Nachkommen weiss, war die Testpflanze …",
       "mischerbig", ["reinerbig", "weiss", "ohne Allele"],
       "Verhältnis rot zu weiss wie 1 zu 1."),
  wahl(2, b, "Blühen alle Nachkommen rot, war die Testpflanze …", "reinerbig",
       ["mischerbig", "weiss", "rezessiv"],
       "Keine weisse Blüte tritt auf."),
  wahl(3, b, "Die Rückkreuzung dient dazu, …",
       "die Erbanlagen einer Pflanze zu prüfen",
       ["neue Farben zu züchten", "die Blüten zu zählen",
        "den Boden zu prüfen"],
       "Das Aussehen allein verrät sie nicht."),
  wahl(4, b, "Zwei rot blühende Pflanzen können …",
       "verschiedene Erbanlagen haben",
       ["nie verschiedene Erbanlagen haben",
        "nur BB sein", "nur Bb sein"],
       "BB und Bb sehen gleich aus."),
 ]})

# ------------------------------------------------------------- Karyogramm
b = "karyogramm"
blaetter.append({
 "bild": b, "titel": "Die Vererbung des Geschlechts",
 "begriffe": ["Eizelle", "Spermium", "X-Chromosom", "Y-Chromosom"],
 "items": [
  wort(1, b, "Die Eizelle trägt immer ein …", "X",
       "Die Mutter bildet nur solche Eizellen."),
  wahl(1, b, "Das Spermium trägt …", "ein X oder ein Y",
       ["immer ein X", "immer ein Y", "zwei X"],
       "Darum entscheidet es."),
  wahl(2, b, "Ein Mädchen entsteht aus …", "X und X",
       ["X und Y", "Y und Y", "zwei Eizellen"],
       "Zweimal das X-Chromosom."),
  wahl(3, b, "Über das Geschlecht des Kindes entscheidet …", "das Spermium",
       ["die Eizelle", "die Mutter", "der Zufall der Eizelle"],
       "Weil nur es ein Y tragen kann."),
  wahl(4, b, "Mädchen und Bub sind …", "gleich wahrscheinlich",
       ["verschieden wahrscheinlich", "nicht vorhersagbar",
        "vom Alter abhängig"],
       "Je zur Hälfte X und Y."),
 ]})

# ------------------------------------------------------- Verteilungsfehler
b = "verteilungsfehler"
blaetter.append({
 "bild": b, "titel": "Verteilungsfehler bei der Meiose",
 "begriffe": ["Verteilungsfehler", "Trisomie 21", "Keimzelle"],
 "items": [
  wort(1, b, "Liegt das Chromosom 21 dreifach vor, spricht man von …",
       "Trisomie 21", "Auch Down-Syndrom genannt."),
  wahl(1, b, "Beim Fehler trennt sich …", "das Chromosomen-Paar nicht",
       ["jedes Chromosom einzeln", "die ganze Zelle nicht",
        "die DNA nicht"],
       "Eine Keimzelle hat beide, die andere keines."),
  wahl(2, b, "Normalerweise erhält jede Keimzelle …", "ein Chromosom des Paares",
       ["beide Chromosomen des Paares", "kein Chromosom",
        "drei Chromosomen"],
       "So geht der halbe Satz weiter."),
  wahl(3, b, "Verschmilzt eine Keimzelle mit beiden Chromosomen mit einer normalen Keimzelle, …",
       "liegt dieses Chromosom im Kind dreifach vor",
       ["fehlt dem Kind ein Chromosom",
        "bleibt alles gleich", "entsteht keine Zelle"],
       "Zwei plus eines ergibt drei."),
 ]})

# ------------------------------------------------------------ Genmutation
b = "genmutation"
blaetter.append({
 "bild": b, "titel": "Die Genmutation",
 "begriffe": ["Mutation", "Base", "Eiweiss", "Albinismus", "Melanin"],
 "items": [
  wahl(1, b, "Bei dieser Mutation wird …", "eine Base ausgetauscht",
       ["ein ganzes Chromosom verdoppelt",
        "die Zelle geteilt", "ein Eiweiss zerstört"],
       "Aus T wird C im Beispiel."),
  wahl(2, b, "Die Zelle liest die Abfolge der Basen und baut danach …",
       "ein Eiweiss", ["ein Chromosom", "eine Zelle", "ein Gen"],
       "Hier das Eiweiss für den Farbstoff."),
  wahl(3, b, "Beim Albinismus fehlt dem Körper …", "Melanin",
       ["Insulin", "Eisen", "Vitamin D"],
       "Haut, Haare und Augen bleiben hell."),
  wahl(4, b, "Eine einzige vertauschte Base …", "kann ein Merkmal verändern",
       ["bleibt immer ohne Folgen", "zerstört die Zelle",
        "verdoppelt das Gen"],
       "Das Eiweiss entsteht dann nicht."),
 ]})

# ------------------------------------------------------ Insulin-Gentechnik
b = "insulin-gentechnik"
blaetter.append({
 "bild": b, "titel": "Insulin aus Bakterien",
 "begriffe": ["Gentechnik", "Plasmid", "Enzym", "Insulin", "Diabetes"],
 "items": [
  spot(1, b, "Zeige den Schritt, in dem das Gen ins Plasmid eingebaut wird.",
       "Einbau ins Plasmid", 0.530, 0.488, 0.07, "Der dritte Schritt."),
  wort(1, b, "Das Gen wird aus der DNA herausgeschnitten von bestimmten …",
       "Enzymen", "Sie schneiden an festgelegten Stellen."),
  wort(2, b, "Die Ring-DNA eines Bakteriums heisst …", "Plasmid",
       "Dort wird das Gen eingesetzt."),
  wahl(1, b, "Jedes neue Bakterium …", "trägt das Gen und stellt Insulin her",
       ["verliert das Gen", "stirbt ab",
        "stellt nur eigenes Eiweiss her"],
       "Das Plasmid wird mitvermehrt."),
  wahl(2, b, "Menschen mit Diabetes spritzen Insulin, um …",
       "den Blutzucker zu regeln",
       ["den Blutdruck zu senken", "Eiweiss zu ersetzen",
        "Bakterien zu bekämpfen"],
       "Ihr Körper stellt zu wenig davon her."),
  wahl(3, b, "Früher stammte Insulin …", "aus der Bauchspeicheldrüse von Tieren",
       ["aus Bakterien", "aus Pflanzen", "aus Hefe"],
       "Von Schweinen und Rindern."),
  reihe(1, b, "Bringe die Herstellung in die richtige Reihenfolge.",
        ["das Gen in der menschlichen Zelle",
         "das Gen wird ausgeschnitten",
         "das Gen wird ins Plasmid eingebaut",
         "die Bakterien vermehren sich und stellen Insulin her"],
        "Vier nummerierte Schritte im Bild."),
 ]})

kap = {"id": "nt-kap21", "fach": "Natur und Technik", "kapitel": 21,
       "titel": "Genetik und Gentechnik", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
