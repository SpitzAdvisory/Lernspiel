# -*- coding: utf-8 -*-
"""Baut nt/kapitel-15.json, «Nervensystem, Akustik und Optik».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Zeigeaufgaben stehen dort, wo
die Zeichnung einen eindeutigen Punkt traegt (gen/nt_svg_punkte.py).
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k15"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ------------------------------------------------------------ Nervenzelle
b = "nervenzelle"
blaetter.append({
 "bild": b, "titel": "Die Nervenzelle",
 "begriffe": ["Nervenzelle", "Zellfortsatz", "Impuls", "Sinneszelle",
              "Zentralnervensystem", "peripheres Nervensystem"],
 "items": [
  wort(1, b, "Weitergeleitet werden die Informationen als elektrische …", "Impulse",
       "Von Zelle zu Zelle."),
  wort(2, b, "Einen Reiz wandelt in elektrische Impulse um die …", "Sinneszelle",
       "Danach übernehmen die Nervenzellen."),
  wahl(1, b, "Der Impuls läuft in der Nervenzelle …", "in eine Richtung",
       ["in beide Richtungen", "im Kreis", "ungerichtet"],
       "Der Pfeil im Bild zeigt sie an."),
  wahl(2, b, "Jede Sinneszelle spricht an …", "auf einen bestimmten Reiz",
       ["auf jeden Reiz", "nur auf Licht", "nur auf Schall"],
       "Darum braucht es viele verschiedene Sinneszellen."),
  wahl(3, b, "Zum Zentralnervensystem gehören …", "Gehirn und Rückenmark",
       ["die Nerven in Armen und Beinen", "die Sinneszellen",
        "die Muskeln"],
       "Im Bild gelb gezeichnet."),
  wahl(4, b, "Die Nervenzelle hat viele kurze Fortsätze und …",
       "einen langen Zellfortsatz",
       ["keinen langen Fortsatz", "zwei lange Fortsätze",
        "nur kurze Fortsätze"],
       "Über ihn verlässt der Impuls die Zelle."),
  wahl(5, b, "Zum peripheren Nervensystem gehören …", "die Nerven im ganzen Körper",
       ["Gehirn und Rückenmark", "nur das Gehirn", "nur die Sinneszellen"],
       "Im Bild blau gezeichnet."),
 ]})

# ---------------------------------------------------------- Reiz-Reaktion
b = "reiz-reaktion"
blaetter.append({
 "bild": b, "titel": "Vom Reiz zur Reaktion",
 "begriffe": ["Reiz", "Sinnesorgan", "Nerv", "Gehirn", "Muskel", "Reaktion"],
 "items": [
  wort(1, b, "Der Anfang des Wegs ist der …", "Reiz",
       "Zum Beispiel ein Geräusch."),
  wort(2, b, "Die Antwort des Körpers am Ende heisst …", "Reaktion",
       "Zum Beispiel das Anhalten."),
  wahl(1, b, "Entschieden wird im …", "Gehirn",
       ["Ohr", "Muskel", "Nerv"],
       "Dort laufen die Impulse zusammen."),
  wahl(2, b, "Ausgeführt wird die Reaktion von den …", "Muskeln",
       ["Sinneszellen", "Nerven", "Knochen"],
       "Sie ziehen sich zusammen."),
  wahl(3, b, "Der ganze Weg vom Reiz zur Reaktion dauert …",
       "Bruchteile einer Sekunde",
       ["mehrere Sekunden", "eine Minute", "Stunden"],
       "Darum wirkt die Reaktion sofort."),
  reihe(1, b, "Bringe den Weg vom Reiz zur Reaktion in die richtige Reihenfolge.",
        ["der Reiz trifft das Sinnesorgan",
         "die Sinneszelle bildet elektrische Impulse",
         "Nerven leiten die Impulse zum Gehirn",
         "das Gehirn entscheidet",
         "Nerven leiten den Befehl zu den Muskeln",
         "der Muskel führt die Reaktion aus"],
        "Vom Ohr zum Gehirn und zurück zum Muskel."),
 ]})

# -------------------------------------------------------------------- Ohr
b = "ohr"
blaetter.append({
 "bild": b, "titel": "Das Ohr",
 "begriffe": ["Gehörgang", "Trommelfell", "Gehörknöchelchen", "Amboss",
              "Steigbügel", "ovales Fenster", "Hörschnecke"],
 "items": [
  wort(1, b, "Der Schall gelangt durch den … zum Trommelfell.", "Gehörgang",
       "Der Weg vom Ohrmuschel nach innen."),
  wort(2, b, "Die Zahl der Gehörknöchelchen beträgt …", "3",
       "Hammer, Amboss und Steigbügel."),
  wort(3, b, "Die Hörsinneszellen sitzen in der …", "Hörschnecke",
       "Dort entstehen die elektrischen Impulse."),
  wahl(1, b, "Die Gehörknöchelchen liegen im …", "Mittelohr",
       ["Aussenohr", "Innenohr", "Gehirn"],
       "Zwischen Trommelfell und ovalem Fenster."),
  wahl(2, b, "Der Steigbügel überträgt die Schwingung auf …", "das ovale Fenster",
       ["das Trommelfell", "den Gehörgang", "den Sehnerv"],
       "Von dort geht es in die Hörschnecke."),
  wahl(3, b, "Ein Geräusch entsteht …", "erst im Gehirn",
       ["im Trommelfell", "in der Hörschnecke", "im Gehörgang"],
       "Das Ohr liefert nur die Impulse."),
  wahl(4, b, "Die Richtung eines Geräuschs erkennen wir, weil …",
       "wir zwei Ohren haben",
       ["der Schall schneller wird", "das Gehirn rät",
        "die Hörschnecke sich dreht"],
       "Der Schall trifft die beiden Ohren verschieden."),
  reihe(1, b, "Bringe den Weg des Schalls durch das Ohr in die richtige Reihenfolge.",
        ["Gehörgang", "Trommelfell", "Gehörknöchelchen", "ovales Fenster",
         "Hörschnecke", "Hörnerv zum Gehirn"],
        "Von aussen nach innen."),
 ]})

# -------------------------------------------------------- Schallausbreitung
b = "schallausbreitung"
blaetter.append({
 "bild": b, "titel": "Schall braucht einen Träger",
 "begriffe": ["Schall", "Membran", "Teilchenmodell", "Luft", "Vakuum"],
 "items": [
  wort(1, b, "Der schwingende Teil des Lautsprechers heisst …", "Membran",
       "Sie stösst die Luft-Teilchen an."),
  wahl(1, b, "Im luftleeren Raum …", "gibt es keinen Ton",
       ["ist der Ton lauter", "ist der Ton leiser", "ist der Ton höher"],
       "Ohne Träger keine Weitergabe."),
  wahl(2, b, "Bei der Schallausbreitung wandern …",
       "nur das Muster aus dichten und dünnen Stellen",
       ["die Luft-Teilchen mit", "die Membran mit",
        "die Teilchen zum Ohr und zurück"],
       "Jedes Teilchen schwingt um seinen Platz."),
  wahl(3, b, "Am Ohr setzt das Muster … in Schwingung.", "das Trommelfell",
       ["die Hörschnecke", "den Sehnerv", "den Gehörgang"],
       "Dort beginnt der Weg durch das Ohr."),
  wahl(4, b, "Schall breitet sich aus in …", "Luft, Wasser und festen Körpern",
       ["nur in Luft", "nur im Vakuum", "nur in Wasser"],
       "Es braucht nur Teilchen, die sich anstossen."),
  mehr(1, b, "Welche Aussagen über die Luft-Teilchen stimmen? Wähle alle aus.",
       ["Jedes Teilchen schwingt um seinen Platz",
        "Die Teilchen stossen ihre Nachbarn an"],
       ["Die Teilchen fliegen zum Ohr", "Die Teilchen verschwinden"],
       "Im Teilchenmodell rechts."),
 ]})

# ----------------------------------------------------------------- Linsen
b = "linsen"
blaetter.append({
 "bild": b, "titel": "Sammellinse und Zerstreuungslinse",
 "begriffe": ["Sammellinse", "Zerstreuungslinse", "Brennpunkt"],
 "items": [
  wort(1, b, "Der Punkt, in dem sich die Strahlen treffen, heisst …", "Brennpunkt",
       "Bei der Sammellinse liegt er hinter der Linse."),
  wahl(1, b, "Parallele Strahlen werden von der Sammellinse …", "gebündelt",
       ["zerstreut", "gespiegelt", "verschluckt"],
       "Sie treffen sich im Brennpunkt."),
  wahl(2, b, "Die Zerstreuungslinse …", "lenkt die Strahlen auseinander",
       ["bündelt die Strahlen", "lässt die Strahlen gerade",
        "kehrt die Strahlen um"],
       "Ihr Brennpunkt ist nur gedacht."),
  wahl(3, b, "Eine Sammellinse ist …", "in der Mitte dicker als am Rand",
       ["in der Mitte dünner als am Rand", "überall gleich dick",
        "immer aus Glas"],
       "Die Form entscheidet über die Wirkung."),
  wahl(4, b, "Eine Lupe ist eine …", "Sammellinse",
       ["Zerstreuungslinse", "Spiegel", "Lochkamera"],
       "Sie macht ein vergrössertes Bild."),
 ]})

# -------------------------------------------------------------------- Auge
b = "auge"
blaetter.append({
 "bild": b, "titel": "Das Auge",
 "begriffe": ["Hornhaut", "Iris", "Pupille", "Linse", "Glaskörper",
              "Netzhaut", "Sehnerv"],
 "items": [
  spot(1, b, "Zeige die Hornhaut.", "Hornhaut", 0.252, 0.411, 0.035,
       "Ganz vorne am Auge."),
  spot(2, b, "Zeige die Linse.", "Linse", 0.279, 0.545, 0.035,
       "Hinter der Pupille."),
  spot(3, b, "Zeige die Netzhaut.", "Netzhaut", 0.643, 0.420, 0.035,
       "Die innere Schicht hinten im Auge."),
  spot(4, b, "Zeige den Sehnerv.", "Sehnerv", 0.674, 0.554, 0.035,
       "Er führt zum Gehirn."),
  wort(1, b, "Die Öffnung in der Iris heisst …", "Pupille",
       "Sie wird bei Helligkeit kleiner."),
  wort(2, b, "Aufgenommen wird das Bild auf der …", "Netzhaut",
       "Dort sitzen die Sinneszellen."),
  wahl(1, b, "Gebündelt wird das Licht von …", "Hornhaut und Linse",
       ["Netzhaut und Sehnerv", "Iris und Pupille", "Glaskörper und Sehnerv"],
       "Zwei Teile wirken zusammen."),
  wahl(2, b, "Die Iris regelt …", "wie viel Licht ins Auge fällt",
       ["die Schärfe", "die Farbe des Bilds", "die Grösse des Auges"],
       "Sie arbeitet wie eine Blende."),
  wahl(3, b, "Weitergeleitet werden die Impulse vom Auge durch den …", "Sehnerv",
       ["Hörnerv", "Glaskörper", "Ringmuskel"],
       "Er endet im Gehirn."),
 ]})

# ------------------------------------------------------------- Sehfehler
b = "sehfehler"
blaetter.append({
 "bild": b, "titel": "Augenfehler und ihre Korrektur",
 "begriffe": ["Kurzsichtigkeit", "Weitsichtigkeit", "Sammellinse",
              "Zerstreuungslinse"],
 "items": [
  wort(1, b, "Ist das Auge zu lang, entsteht …", "Kurzsichtigkeit",
       "Das Bild entsteht zu früh, vor der Netzhaut."),
  wort(2, b, "Ist das Auge zu kurz, entsteht …", "Weitsichtigkeit",
       "Das Bild entsteht zu spät, hinter der Netzhaut."),
  wahl(1, b, "Kurzsichtigkeit wird korrigiert mit einer …", "Zerstreuungslinse",
       ["Sammellinse", "Lochkamera", "Lupe"],
       "Sie verschiebt das Bild nach hinten."),
  wahl(2, b, "Weitsichtigkeit wird korrigiert mit einer …", "Sammellinse",
       ["Zerstreuungslinse", "Spiegel", "Blende"],
       "Sie verschiebt das Bild nach vorne."),
  wahl(3, b, "Ein kurzsichtiges Auge sieht schlecht …", "in die Ferne",
       ["in die Nähe", "bei Tag", "bei Nacht"],
       "Darum der Name."),
  wahl(4, b, "Scharf ist das Bild, wenn es entsteht …", "genau auf der Netzhaut",
       ["vor der Netzhaut", "hinter der Netzhaut", "im Sehnerv"],
       "Davor oder dahinter wird es unscharf."),
 ]})

# ---------------------------------------------------------- Nervensystem
b = "nervensystem"
blaetter.append({
 "bild": b, "titel": "Zentrales und peripheres Nervensystem",
 "begriffe": ["Zentralnervensystem", "peripheres Nervensystem", "Gehirn",
              "Rückenmark", "Nerv"],
 "items": [
  wort(1, b, "Gehirn und Rückenmark bilden zusammen das …",
       "Zentralnervensystem", "Die Abkürzung lautet ZNS."),
  wort(2, b, "Die Nerven im übrigen Körper bilden das …",
       "periphere Nervensystem", "Die Abkürzung lautet PNS."),
  wahl(1, b, "Das Rückenmark verläuft …", "in der Wirbelsäule",
       ["im Brustkorb", "im Schädel", "in den Armen"],
       "Die Wirbel schützen es."),
  wahl(2, b, "Ein Nerv ist …", "ein Bündel von Nervenzellfortsätzen",
       ["ein Muskel", "ein Knochen", "eine einzelne Zelle"],
       "Viele Fortsätze liegen wie Drähte in einem Kabel."),
  wahl(3, b, "Die beiden Teile des Nervensystems …", "arbeiten zusammen",
       ["arbeiten unabhängig", "arbeiten gegeneinander",
        "wechseln sich ab"],
       "Zwei Teile, eine Aufgabe."),
 ]})

# -------------------------------------------------------- Schwingungsbild
b = "schwingungsbild"
blaetter.append({
 "bild": b, "titel": "Tonhöhe und Lautstärke",
 "begriffe": ["Tonhöhe", "Lautstärke", "Frequenz", "Amplitude"],
 "items": [
  wahl(1, b, "Ein hoher Ton zeigt im Schwingungsbild …", "engere Wellen",
       ["weitere Wellen", "höhere Wellen", "flachere Wellen"],
       "Je höher der Ton, desto dichter die Schwingungen."),
  wahl(2, b, "Ein lauter Ton zeigt im Schwingungsbild …", "höhere Ausschläge",
       ["engere Wellen", "weitere Wellen", "kleinere Ausschläge"],
       "Je lauter, desto grösser der Ausschlag."),
  wahl(3, b, "Die Zahl der Schwingungen je Sekunde heisst …", "Frequenz",
       ["Amplitude", "Lautstärke", "Wellenlänge"],
       "Gemessen wird sie in Hertz."),
  wahl(4, b, "Die Höhe des Ausschlags heisst …", "Amplitude",
       ["Frequenz", "Tonhöhe", "Periode"],
       "Sie gehört zur Lautstärke."),
  wahl(5, b, "Ein tiefer, lauter Ton zeigt …", "weite Wellen mit grossem Ausschlag",
       ["enge Wellen mit grossem Ausschlag",
        "weite Wellen mit kleinem Ausschlag",
        "enge Wellen mit kleinem Ausschlag"],
       "Oben rechts im Bild."),
 ]})

# ------------------------------------------------------- Reflexionsgesetz
b = "reflexionsgesetz"
blaetter.append({
 "bild": b, "titel": "Reflexion am Spiegel",
 "begriffe": ["Lot", "Einfallswinkel", "Reflexionswinkel", "Spiegel"],
 "items": [
  wort(1, b, "Die Senkrechte auf dem Spiegel heisst …", "Lot",
       "Von ihr aus werden die Winkel gemessen."),
  wahl(1, b, "Das Reflexionsgesetz lautet …", "Einfallswinkel gleich Reflexionswinkel",
       ["Einfallswinkel grösser als Reflexionswinkel",
        "Einfallswinkel kleiner als Reflexionswinkel",
        "beide Winkel betragen 90 Grad"],
       "Unten im Bild als Gleichung."),
  wahl(2, b, "Gemessen werden die Winkel …", "zwischen Strahl und Lot",
       ["zwischen Strahl und Spiegel", "zwischen Lot und Spiegel",
        "zwischen den beiden Strahlen"],
       "Darum ist das Lot eingezeichnet."),
  wahl(3, b, "Ein Strahl trifft unter 30 Grad zum Lot auf den Spiegel. Er wird reflektiert unter …",
       "30 Grad", ["60 Grad", "90 Grad", "15 Grad"],
       "Die beiden Winkel sind gleich gross."),
  wahl(4, b, "Trifft der Strahl längs des Lots auf den Spiegel, …",
       "kommt er denselben Weg zurück",
       ["läuft er dem Spiegel entlang", "verschwindet er",
        "wird er um 90 Grad abgelenkt"],
       "Der Einfallswinkel beträgt dann null."),
 ]})

# -------------------------------------------------------- Bildkonstruktion
b = "bildkonstruktion"
blaetter.append({
 "bild": b, "titel": "Bildkonstruktion an der Sammellinse",
 "begriffe": ["Parallelstrahl", "Mittelpunktstrahl", "Brennpunktstrahl",
              "Bild", "Gegenstand"],
 "items": [
  wort(1, b, "Der Strahl, der geradeaus weitergeht, heisst …", "Mittelpunktstrahl",
       "Er trifft die Mitte der Linse."),
  wahl(1, b, "Der Parallelstrahl wird nach der Linse zum …", "Brennpunktstrahl",
       ["Mittelpunktstrahl", "Parallelstrahl", "Lot"],
       "Er läuft durch den Brennpunkt."),
  wahl(2, b, "Der Brennpunktstrahl wird nach der Linse zum …", "Parallelstrahl",
       ["Mittelpunktstrahl", "Brennpunktstrahl", "Lot"],
       "Die Umkehrung des ersten Hauptstrahls."),
  wahl(3, b, "Für die Konstruktion genügen …", "zwei Hauptstrahlen",
       ["vier Hauptstrahlen", "ein Hauptstrahl", "sechs Hauptstrahlen"],
       "Der dritte dient zur Kontrolle."),
  wahl(4, b, "Das Bild entsteht dort, wo sich …", "die Strahlen schneiden",
       ["die Linse befindet", "der Brennpunkt liegt",
        "der Gegenstand steht"],
       "Rechts der Linse im Bild."),
  reihe(1, b, "Bringe die Konstruktion in die richtige Reihenfolge.",
        ["den Gegenstand einzeichnen",
         "den Parallelstrahl zeichnen",
         "den Mittelpunktstrahl zeichnen",
         "den Schnittpunkt suchen",
         "das Bild einzeichnen"],
        "Zuerst die Strahlen, dann der Schnittpunkt."),
 ]})

# ------------------------------------------------------------- Lochkamera
b = "lochkamera"
blaetter.append({
 "bild": b, "titel": "Die Lochkamera",
 "begriffe": ["Lochkamera", "Schirm", "Bild auf dem Kopf", "Lichtstrahl"],
 "items": [
  wahl(1, b, "Das Bild in der Lochkamera steht …", "auf dem Kopf",
       ["aufrecht", "seitenrichtig und aufrecht", "schräg"],
       "Die Strahlen kreuzen sich im Loch."),
  wahl(2, b, "Aufgefangen wird das Bild auf dem …", "Schirm",
       ["Loch", "Gegenstand", "Spiegel"],
       "Die Rückwand der Kamera."),
  wahl(3, b, "Ein grösseres Loch macht das Bild …", "heller, aber unschärfer",
       ["dunkler und schärfer", "heller und schärfer",
        "unverändert"],
       "Mehr Licht, aber verwischte Punkte."),
  wahl(4, b, "Das Bild wird grösser, wenn …", "der Schirm weiter vom Loch entfernt ist",
       ["der Schirm näher am Loch ist", "das Loch kleiner wird",
        "der Gegenstand näher kommt"],
       "Die Strahlen laufen weiter auseinander."),
  wahl(5, b, "Die Lochkamera braucht …", "keine Linse",
       ["eine Sammellinse", "eine Zerstreuungslinse", "einen Spiegel"],
       "Nur ein kleines Loch."),
 ]})

# ---------------------------------------------------------- Akkommodation
b = "akkommodation"
blaetter.append({
 "bild": b, "titel": "Akkommodation",
 "begriffe": ["Akkommodation", "Ringmuskel", "Linse", "Netzhaut"],
 "items": [
  wort(1, b, "Das Scharfstellen des Auges heisst …", "Akkommodation",
       "Die Linse verändert dabei ihre Form."),
  wahl(1, b, "Beim Blick in die Ferne ist die Linse …", "flach",
       ["rund", "verschoben", "trüb"],
       "Der Ringmuskel ist dabei entspannt."),
  wahl(2, b, "Beim Blick in die Nähe ist der Ringmuskel …", "angespannt",
       ["entspannt", "gelähmt", "flach"],
       "Die Linse wird dadurch runder."),
  wahl(3, b, "Eine runde Linse bricht das Licht …", "stärker",
       ["schwächer", "gleich stark", "gar nicht"],
       "Darum braucht es sie für die Nähe."),
  wahl(4, b, "Lange Bildschirmarbeit ermüdet die Augen, weil …",
       "der Ringmuskel dauernd angespannt bleibt",
       ["die Netzhaut sich abnutzt", "die Pupille zu gross wird",
        "der Sehnerv sich dehnt"],
       "Der Blick in die Ferne entspannt ihn."),
 ]})

kap = {"id": "nt-kap15", "fach": "Natur und Technik", "kapitel": 15,
       "titel": "Nervensystem, Akustik und Optik", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
