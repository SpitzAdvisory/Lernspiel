# -*- coding: utf-8 -*-
"""Baut nt/kapitel-14.json, «Ernährung und Verdauung».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Die Zeigepunkte stammen aus
gen/nt_svg_punkte.py; bei den anatomischen Zeichnungen liegen sie auf
den Markierungen der Beschriftungen.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k14"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ------------------------------------------------------ Verdauungsorgane
b = "verdauungsorgane"
blaetter.append({
 "bild": b, "titel": "Die Verdauungsorgane",
 "begriffe": ["Speiseröhre", "Magen", "Dünndarm", "Dickdarm", "Leber",
              "Bauchspeicheldrüse"],
 "items": [
  spot(1, b, "Zeige den Magen.", "Magen", 0.569, 0.481, 0.05,
       "Zwischen Speiseröhre und Dünndarm."),
  spot(2, b, "Zeige den Dünndarm.", "Dünndarm", 0.558, 0.662, 0.05,
       "Dort gelangen die Grundbausteine ins Blut."),
  spot(3, b, "Zeige die Leber.", "Leber", 0.431, 0.470, 0.032,
       "Sie bildet die Gallenflüssigkeit."),
  spot(4, b, "Zeige die Bauchspeicheldrüse.", "Bauchspeicheldrüse", 0.450, 0.581, 0.032,
       "Sie liefert Verdauungsenzyme."),
  wort(1, b, "Den Bissen zum Magen schiebt die …", "Speiseröhre",
       "Ein Muskelschlauch."),
  wort(2, b, "Dem Rest das Wasser entzieht der …", "Dickdarm",
       "Danach bleibt der Kot zurück."),
  wort(3, b, "Das Enzym im Speichel heisst …", "Amylase",
       "Es beginnt mit der Stärke."),
  wahl(1, b, "Proteine werden zerlegt …", "im Magen durch Säure und Enzyme",
       ["im Mund durch Amylase", "im Dickdarm", "in der Leber"],
       "Dafür braucht es Salzsäure und Pepsin."),
  wahl(2, b, "Die Grundbausteine gelangen ins Blut …", "im Dünndarm",
       ["im Magen", "im Dickdarm", "in der Speiseröhre"],
       "Dort ist die Oberfläche am grössten."),
  wahl(3, b, "Jedes Verdauungsenzym zerlegt …", "nur einen bestimmten Nährstoff",
       ["alle Nährstoffe", "nur Fette", "nur im Mund"],
       "Nach dem Schlüssel-Schloss-Prinzip."),
  reihe(1, b, "Bringe den Weg der Nahrung in die richtige Reihenfolge.",
        ["Mund mit Speichel", "Speiseröhre", "Magen", "Dünndarm", "Dickdarm"],
        "Von oben nach unten."),
 ]})

# ----------------------------------------------------------- Nährstoffe
b = "naehrstoffe"
blaetter.append({
 "bild": b, "titel": "Die Hauptnährstoffe",
 "begriffe": ["Kohlenhydrate", "Fette", "Proteine", "Aminosäure",
              "Einfachzucker", "Stoffwechsel"],
 "items": [
  spot(1, b, "Zeige die Proteine.", "Proteine", 0.804, 0.409, 0.07,
       "Rechts, die Kette aus vielen Kugeln."),
  spot(2, b, "Zeige die Kohlenhydrate.", "Kohlenhydrate", 0.196, 0.409, 0.07,
       "Links aussen."),
  wort(1, b, "Der Grundbaustein der Kohlenhydrate heisst …", "Einfachzucker",
       "Stärke besteht aus vielen davon."),
  wort(2, b, "Die Grundbausteine der Proteine heissen …", "Aminosäuren",
       "Viele bilden eine Kette."),
  wort(3, b, "Aufnahme, Transport, Umwandlung und Abgabe der Stoffe heissen zusammen …",
       "Stoffwechsel", "Ein Wort für alles zusammen."),
  wahl(1, b, "Rasch Energie liefern vor allem die …", "Kohlenhydrate",
       ["Proteine", "Vitamine", "Ballaststoffe"],
       "Darum isst man vor dem Sport Brot oder Teigwaren."),
  wahl(2, b, "Energie speichern vor allem die …", "Fette",
       ["Kohlenhydrate", "Proteine", "Mineralstoffe"],
       "Ein Gramm Fett liefert mehr als ein Gramm Zucker."),
  wahl(3, b, "Der Baustoff für den Körper sind vor allem die …", "Proteine",
       ["Fette", "Kohlenhydrate", "Vitamine"],
       "Muskeln bestehen grösstenteils daraus."),
  wahl(4, b, "Aus Glycerin und Fettsäuren bestehen die …", "Fette",
       ["Proteine", "Kohlenhydrate", "Vitamine"],
       "Der türkise Block im Bild ist das Glycerin."),
  wahl(5, b, "Die Verdauung zerlegt die Nährstoffe, damit …",
       "das Blut die Bausteine aufnehmen kann",
       ["sie besser schmecken", "sie länger haltbar sind",
        "der Magen leer wird"],
       "Nur kleine Bausteine passen durch die Darmwand."),
  mehr(1, b, "Welche Stoffe braucht der Körper zusätzlich in kleineren Mengen? Wähle alle aus.",
       ["Vitamine", "Mineralstoffe", "Ballaststoffe"],
       ["Stärke", "Fettsäuren"],
       "Unten im Bild genannt."),
 ]})

# ---------------------------------------------------------------- Enzym
b = "enzym"
blaetter.append({
 "bild": b, "titel": "Enzyme",
 "begriffe": ["Enzym", "Amylase", "Stärke", "Malzzucker",
              "Schlüssel-Schloss-Prinzip"],
 "items": [
  wort(1, b, "Das Enzym im Speichel heisst …", "Amylase",
       "Es spaltet Stärke."),
  wort(2, b, "Aus Stärke entsteht durch Amylase …", "Malzzucker",
       "Ein Zweifachzucker."),
  wahl(1, b, "Enzyme arbeiten nach dem …", "Schlüssel-Schloss-Prinzip",
       ["Hebelgesetz", "Zufallsprinzip", "Teilchenmodell"],
       "Nur der passende Stoff passt in die Mulde."),
  wahl(2, b, "Nach der Arbeit ist das Enzym …", "unverbraucht und sofort wieder bereit",
       ["verbraucht", "zerlegt", "in Zucker verwandelt"],
       "Darum genügen kleine Mengen."),
  wahl(3, b, "Stärke ist ein …", "Vielfachzucker",
       ["Einfachzucker", "Zweifachzucker", "Fett"],
       "Aus vielen Einfachzucker-Bausteinen."),
  wahl(4, b, "Für Proteine und Fette braucht es …", "andere Enzyme",
       ["dieselbe Amylase", "gar keine Enzyme", "nur Magensäure"],
       "Jedes Enzym hat seinen Nährstoff."),
  wahl(5, b, "Ein Stück Brot schmeckt nach langem Kauen süss, weil …",
       "die Amylase Stärke zu Malzzucker spaltet",
       ["der Speichel Zucker enthält", "das Brot Zucker enthält",
        "der Magen Säure schickt"],
       "Die Verdauung beginnt im Mund."),
  reihe(1, b, "Bringe die Arbeit des Enzyms in die richtige Reihenfolge.",
        ["die Stärke trifft auf das Enzym",
         "die Stärke passt in die Mulde",
         "das Enzym spaltet sie zu Malzzucker",
         "das Enzym arbeitet sofort weiter"],
        "Drei Bilder, dann der Hinweis unten."),
 ]})

# ---------------------------------------------------------------- Magen
b = "magen"
blaetter.append({
 "bild": b, "titel": "Der Magen",
 "begriffe": ["Magenmund", "Pförtner", "Magensaft", "Salzsäure", "Pepsin",
              "Schleim"],
 "items": [
  spot(1, b, "Zeige den Pförtner.", "Pförtner", 0.329, 0.505, 0.05,
       "Unten am Magenausgang."),
  spot(2, b, "Zeige den Magenmund.", "Magenmund", 0.372, 0.315, 0.05,
       "Oben am Mageneingang."),
  spot(3, b, "Zeige die Muskeln der Magenwand.", "Muskeln der Magenwand",
       0.623, 0.398, 0.06, "Rechts beschriftet, sie kneten den Brei."),
  wort(1, b, "Portionen an den Dünndarm gibt der …", "Pförtner",
       "Er sitzt am Magenausgang."),
  wort(2, b, "Das Enzym im Magensaft heisst …", "Pepsin",
       "Es zerlegt Proteine."),
  wort(3, b, "Die Säure im Magensaft heisst …", "Salzsäure",
       "Sie tötet auch viele Keime ab."),
  wahl(1, b, "Der Magensaft besteht aus …", "Salzsäure, Schleim und Pepsin",
       ["Wasser und Galle", "Amylase und Wasser", "Fett und Säure"],
       "Drei Bestandteile."),
  wahl(2, b, "Der Schleim im Magen …", "schützt die Magenwand vor der Säure",
       ["zerlegt die Proteine", "nimmt Nährstoffe auf",
        "transportiert den Bissen"],
       "Ohne ihn würde sich der Magen selbst angreifen."),
  wahl(3, b, "Im Magen werden vor allem … zerlegt.", "Proteine",
       ["Fette", "Kohlenhydrate", "Vitamine"],
       "Dafür sorgt das Pepsin."),
  wahl(4, b, "Die Muskeln der Magenwand …", "kneten und mischen den Nahrungsbrei",
       ["nehmen Nährstoffe auf", "bilden Enzyme", "schliessen den Darm"],
       "Darum heisst es kneten, mischen, zerlegen."),
 ]})

# ------------------------------------------------------ Dünndarm und Zotten
b = "duenndarm-zotten"
blaetter.append({
 "bild": b, "titel": "Der Dünndarm",
 "begriffe": ["Darmzotte", "Darmfalte", "Blutgefäss", "Lymphgefäss",
              "Oberfläche"],
 "items": [
  spot(1, b, "Zeige eine Darmzotte.", "Darmzotte", 0.412, 0.378, 0.05,
       "Die kleinen Ausstülpungen der Darmwand."),
  spot(2, b, "Zeige das Lymphgefäss.", "Lymphgefäss", 0.416, 0.574, 0.05,
       "Es nimmt die Fette auf."),
  spot(3, b, "Zeige die Blutgefässe.", "Blutgefässe", 0.652, 0.494, 0.05,
       "Sie nehmen Zucker und Aminosäuren auf."),
  wort(1, b, "Die Fette nimmt im Dünndarm das … auf.", "Lymphgefäss",
       "Nicht das Blutgefäss."),
  wort(2, b, "Zucker und Aminosäuren nehmen die … auf.", "Blutgefässe",
       "Von dort geht es zu den Zellen."),
  wahl(1, b, "Falten und Zotten vergrössern die Dünndarmwand auf rund …",
       "200 Quadratmeter",
       ["2 Quadratmeter", "20 Quadratmeter", "2000 Quadratmeter"],
       "Etwa die Fläche eines grossen Zimmers mal vier."),
  wahl(2, b, "Eine grosse Oberfläche ist nötig, damit …",
       "möglichst viele Nährstoffe aufgenommen werden",
       ["der Darm schwerer wird", "die Nahrung schneller durchrutscht",
        "weniger Enzyme nötig sind"],
       "Je mehr Fläche, desto mehr Aufnahme."),
  wahl(3, b, "Die Darmzotten sitzen …", "auf der Dünndarmwand",
       ["im Magen", "in der Leber", "im Dickdarm"],
       "Sie stülpen sich in den Darminhalt."),
  mehr(1, b, "Was vergrössert die Oberfläche des Dünndarms? Wähle alle aus.",
       ["Darmfalten", "Darmzotten"],
       ["Magenmund", "Pförtner", "Gallenblase"],
       "Zwei Mittel, beide im Bild."),
 ]})

# ---------------------------------------------------------------- Niere
b = "niere"
blaetter.append({
 "bild": b, "titel": "Die Nieren",
 "begriffe": ["Niere", "Harnleiter", "Harnblase", "Kapillarknäuel",
              "Nierenkanälchen", "Urin"],
 "items": [
  spot(1, b, "Zeige die Niere.", "Niere", 0.205, 0.254, 0.05,
       "Oben links, sie filtert das Blut."),
  spot(2, b, "Zeige die Harnblase.", "Harnblase", 0.241, 0.561, 0.05,
       "Unten, sie sammelt den Urin."),
  spot(3, b, "Zeige das Kapillarknäuel.", "Kapillarknäuel", 0.586, 0.401, 0.05,
       "Im Nierenkörperchen, rechts vergrössert."),
  spot(4, b, "Zeige das Nierenkanälchen.", "Nierenkanälchen", 0.584, 0.631, 0.05,
       "Dort holt der Körper Brauchbares zurück."),
  wort(1, b, "Den Urin von der Niere zur Blase führt der …", "Harnleiter",
       "Ein dünner Schlauch."),
  wort(2, b, "Filtriert wird das Blut im …", "Nierenkörperchen",
       "Dort liegt das Kapillarknäuel in der Kapsel."),
  wahl(1, b, "Die Nieren …", "filtern das Blut",
       ["bilden Blut", "verdauen Fette", "speichern Zucker"],
       "Sie sind die Kläranlage des Körpers."),
  wahl(2, b, "Im Nierenkanälchen holt der Körper …", "Brauchbares zurück",
       ["Abfall zurück", "Blut zurück", "Enzyme zurück"],
       "Was fehlt, wird nicht ausgeschieden."),
  wahl(3, b, "Gesammelt wird der Urin in der …", "Harnblase",
       ["Niere", "Leber", "Gallenblase"],
       "Erst dort wartet er auf das Wasserlassen."),
 ]})

# ----------------------------------------------------------- Blutzucker
b = "blutzucker"
blaetter.append({
 "bild": b, "titel": "Der Blutzuckerspiegel",
 "begriffe": ["Blutzuckerspiegel", "Insulin", "Mahlzeit"],
 "items": [
  spot(1, b, "Zeige den Anstieg nach dem Frühstück.", "Frühstück", 0.185, 0.643, 0.05,
       "Der erste Punkt am Morgen."),
  spot(2, b, "Zeige den Anstieg nach dem Abendessen.", "Abendessen", 0.700, 0.643, 0.05,
       "Der letzte Punkt am Abend."),
  wort(1, b, "Das Hormon, das den Blutzucker senkt, heisst …", "Insulin",
       "Es bringt den Zucker in die Zellen."),
  wahl(1, b, "Nach jeder Mahlzeit …", "steigt der Zuckergehalt im Blut",
       ["sinkt der Zuckergehalt im Blut", "bleibt er genau gleich",
        "hört die Verdauung auf"],
       "Darum zeigt die Kurve drei Spitzen."),
  wahl(2, b, "Der Blutzuckerspiegel bleibt den ganzen Tag …",
       "in einem engen Bereich",
       ["gleich null", "ständig hoch", "ständig tief"],
       "Der graue Streifen im Bild zeigt den normalen Bereich."),
  wahl(3, b, "Das Insulin wird gebildet in der …", "Bauchspeicheldrüse",
       ["Leber", "Niere", "Milz"],
       "Dasselbe Organ liefert auch Verdauungsenzyme."),
  wahl(4, b, "Drei Spitzen zeigt die Kurve, weil …", "drei Mahlzeiten eingenommen wurden",
       ["dreimal Insulin fehlt", "die Messung dreimal gestört war",
        "der Tag drei Teile hat"],
       "Frühstück, Mittagessen, Abendessen."),
 ]})

kap = {"id": "nt-kap14", "fach": "Natur und Technik", "kapitel": 14,
       "titel": "Ernährung und Verdauung", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
