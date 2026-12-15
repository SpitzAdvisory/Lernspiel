# -*- coding: utf-8 -*-
"""Baut nt/kapitel-18.json, «Natürliche Ressourcen».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Das Kapitel führt im Lehrmittel
Luft, Erdöl, Kunststoffe, Metalle und die Folgen ihrer Nutzung.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nt_bausteine import bau

K = "k18"
spot, wort, wahl, mehr, reihe = bau(K)

blaetter = []

# ----------------------------------------------------------- Atombindung
b = "atombindung"
blaetter.append({
 "bild": b, "titel": "Die Atombindung",
 "begriffe": ["Atombindung", "Elektronenpaar", "Molekül", "Doppelbindung"],
 "items": [
  wort(1, b, "Zwei Atome teilen sich ein gemeinsames …", "Elektronenpaar",
       "Zwei Punkte im Bild stehen dafür."),
  wort(2, b, "Die Formel von Chlorwasserstoff lautet …", "HCl",
       "Zwei verschiedene Atome."),
  wahl(1, b, "Eine Atombindung entsteht, wenn zwei Atome …",
       "sich ein Elektronenpaar teilen",
       ["Elektronen abgeben", "Elektronen aufnehmen",
        "sich berühren"],
       "Anders als bei den Ionen gibt keiner etwas ab."),
  wahl(2, b, "Zwischen Kohlenstoff und je einem Sauerstoff im CO2 liegen …",
       "zwei Elektronenpaare",
       ["ein Elektronenpaar", "drei Elektronenpaare", "keine"],
       "Das nennt man eine Doppelbindung."),
  wahl(3, b, "Wasserstoff kommt als H2 vor, weil …",
       "zwei Atome zusammen eine volle Aussenschale erreichen",
       ["Wasserstoff schwer ist", "zwei Atome sich anziehen wie Ionen",
        "die Kerne verschmelzen"],
       "Geteilt wird ein Paar."),
  wahl(4, b, "Teilchen aus mehreren Atomen mit Atombindung heissen …", "Moleküle",
       ["Ionen", "Kristalle", "Gitter"],
       "Salze bilden dagegen Gitter."),
 ]})

# ---------------------------------------------------------- Destillation
b = "destillation"
blaetter.append({
 "bild": b, "titel": "Fraktionierte Destillation des Rohöls",
 "begriffe": ["Rohöl", "Siedetemperatur", "Fraktion", "Benzin", "Kerosin",
              "Dieselöl"],
 "items": [
  spot(1, b, "Zeige die Gase.", "Gase", 0.544, 0.192, 0.06,
       "Ganz oben im Turm."),
  spot(2, b, "Zeige den Rückstand.", "Rückstand", 0.544, 0.784, 0.06,
       "Ganz unten im Turm."),
  wort(1, b, "Die Temperatur im Ofen beträgt …", "400 °C",
       "Dort verdampft das Rohöl."),
  wort(2, b, "Der Treibstoff für Flugzeuge heisst …", "Kerosin",
       "Er siedet zwischen 150 und 250 Grad."),
  wahl(1, b, "Im Turm ist es …", "unten am heissesten",
       ["oben am heissesten", "überall gleich warm",
        "in der Mitte am heissesten"],
       "Nach oben nimmt die Temperatur ab."),
  wahl(2, b, "Auf jedem Boden kondensieren die Stoffe …",
       "mit ähnlicher Siedetemperatur",
       ["mit gleicher Farbe", "mit gleichem Gewicht",
        "in beliebiger Mischung"],
       "Darum heisst es fraktionierte Destillation."),
  wahl(3, b, "Benzin siedet bei …", "35 bis 140 °C",
       ["150 bis 250 °C", "250 bis 360 °C", "über 400 °C"],
       "Die zweite Fraktion von oben."),
  wahl(4, b, "Schweres Heizöl und Paraffin stammen aus …", "dem Rückstand",
       ["den Gasen", "dem Benzin", "dem Kerosin"],
       "Was über 400 Grad bleibt."),
  reihe(1, b, "Bringe die Fraktionen von oben nach unten in die richtige Reihenfolge.",
        ["Gase", "Benzine", "Petroleum und Kerosin",
         "Dieselöl und leichtes Heizöl", "Rückstand"],
        "Je höher im Turm, desto kleiner das Molekül."),
 ]})

# ---------------------------------------------------------------- Alkane
b = "alkane"
blaetter.append({
 "bild": b, "titel": "Die ersten vier Alkane",
 "begriffe": ["Methan", "Ethan", "Propan", "Butan", "Kohlenstoffkette"],
 "items": [
  wort(1, b, "Die Formel von Methan lautet …", "CH4",
       "Ein Kohlenstoff, vier Wasserstoff."),
  wort(2, b, "Das Alkan mit vier Kohlenstoff-Atomen heisst …", "Butan",
       "Seine Formel ist C4H10."),
  wort(3, b, "Wie viele Bindungen bildet jedes Kohlenstoff-Atom?", "4",
       "Immer vier, in jedem Alkan."),
  wahl(1, b, "Die Formel von Ethan lautet …", "C2H6",
       ["C2H4", "C3H8", "CH4"],
       "Zwei Kohlenstoff-Atome in der Kette."),
  wahl(2, b, "Je länger die Kette, desto …", "höher die Siedetemperatur",
       ["tiefer die Siedetemperatur", "leichter das Molekül",
        "kleiner die Zahl der Bindungen"],
       "Methan ist gasförmig, längere Ketten sind flüssig."),
  wahl(3, b, "Erdgas besteht hauptsächlich aus …", "Methan",
       ["Butan", "Propan", "Ethan"],
       "Das einfachste Alkan."),
  wahl(4, b, "Propan hat … Kohlenstoff-Atome.", "drei",
       ["zwei", "vier", "fünf"],
       "Seine Formel lautet C3H8."),
  reihe(1, b, "Bringe die Alkane nach der Länge der Kette in die richtige Reihenfolge.",
        ["Methan", "Ethan", "Propan", "Butan"],
        "Eines, zwei, drei, vier Kohlenstoff-Atome."),
 ]})

# ------------------------------------------------------------ CO2-Kreislauf
b = "co2-kreislauf"
blaetter.append({
 "bild": b, "titel": "Sauerstoff und Kohlenstoffdioxid im Kreislauf",
 "begriffe": ["Fotosynthese", "Atmung", "Verbrennung", "fossile Energieträger"],
 "items": [
  spot(1, b, "Zeige die Pflanze.", "Pflanze", 0.197, 0.738, 0.07,
       "Links unten im Kreislauf."),
  spot(2, b, "Zeige die Verbrennung.", "Verbrennung", 0.495, 0.451, 0.06,
       "In der Mitte, Öl, Gas und Kohle."),
  wort(1, b, "Die Pflanze nimmt im Licht … auf.", "CO2",
       "Und gibt Sauerstoff ab."),
  wort(2, b, "Mensch und Tier nehmen bei der Atmung … auf.", "O2",
       "Und geben Kohlenstoffdioxid ab."),
  wahl(1, b, "Die Fotosynthese läuft …", "im Licht",
       ["im Dunkeln", "nur nachts", "nur im Winter"],
       "Ohne Licht steht sie still."),
  wahl(2, b, "Zusätzliches CO2 in die Luft gibt …",
       "das Verbrennen fossiler Energieträger",
       ["die Atmung der Tiere", "die Fotosynthese",
        "das Wachstum der Pflanzen"],
       "Öl, Gas und Kohle."),
  wahl(3, b, "Atmung und Fotosynthese …", "ergänzen sich",
       ["sind dasselbe", "haben nichts miteinander zu tun",
        "laufen beide nur bei Tag"],
       "Was die einen abgeben, brauchen die anderen."),
 ]})

# ------------------------------------------------------- Treibhauseffekt
b = "treibhauseffekt"
blaetter.append({
 "bild": b, "titel": "Der Treibhauseffekt",
 "begriffe": ["Treibhausgase", "Wärmestrahlung", "Erderwärmung"],
 "items": [
  spot(1, b, "Zeige die Schicht aus Treibhausgasen.", "Treibhausgase",
       0.222, 0.374, 0.07, "Zwischen Sonne und Erdoberfläche."),
  wort(1, b, "Ohne den natürlichen Treibhauseffekt läge die mittlere Temperatur bei etwa minus … Grad.",
       "18", "Die Erde wäre eine Eiswüste."),
  wahl(1, b, "Das Sonnenlicht …", "geht durch die Schicht hindurch",
       ["wird von der Schicht zurückgehalten",
        "wird ganz verschluckt", "erwärmt nur die Schicht"],
       "Es wärmt den Boden."),
  wahl(2, b, "Die Treibhausgase halten zurück …", "die Wärmestrahlung des Bodens",
       ["das Sonnenlicht", "den Wind", "den Regen"],
       "Und schicken sie zur Erde zurück."),
  wahl(3, b, "Mehr CO2 in der Luft bedeutet …", "mehr zurückgehaltene Wärme",
       ["weniger zurückgehaltene Wärme", "mehr Sonnenlicht",
        "kältere Nächte"],
       "Die Erde erwärmt sich zusätzlich."),
  mehr(1, b, "Welche Gase gehören zu den Treibhausgasen? Wähle alle aus.",
       ["Kohlenstoffdioxid", "Methan", "Wasserdampf"],
       ["Stickstoff", "Edelgase"],
       "Im Bild bei der Schicht genannt."),
 ]})

# ----------------------------------------------------------- Saurer Regen
b = "saurer-regen"
blaetter.append({
 "bild": b, "titel": "Der saure Regen",
 "begriffe": ["Schwefeldioxid", "Stickstoffoxide", "Säure", "pH-Wert"],
 "items": [
  spot(1, b, "Zeige den sauren Regen.", "saurer Regen", 0.727, 0.392, 0.07,
       "Rechts in der Mitte."),
  wort(1, b, "Aus Industrie und Kraftwerken stammt vor allem …", "Schwefeldioxid",
       "Die Formel lautet SO2."),
  wort(2, b, "Aus dem Verkehr stammen vor allem …", "Stickstoffoxide",
       "Sie entstehen bei hohen Temperaturen im Motor."),
  wahl(1, b, "Der pH-Wert des sauren Regens liegt bei …", "4,2 bis 4,8",
       ["7", "8 bis 9", "6,5 bis 7"],
       "Deutlich unter dem neutralen Wert."),
  wahl(2, b, "Die Säuren entstehen, wenn die Gase sich verbinden mit …",
       "dem Wasser in der Luft",
       ["dem Sauerstoff", "dem Stickstoff", "dem Boden"],
       "Erst in der Luft, dann fällt der Regen."),
  wahl(3, b, "Der saure Regen schädigt …", "Blätter, Nadeln und Wurzeln",
       ["nur die Blätter", "nur den Boden", "nur Bauten"],
       "Er greift auch Gestein und Bauten an."),
 ]})

# ------------------------------------------------------ Erdöl zu Kunststoff
b = "erdoel-kunststoff"
blaetter.append({
 "bild": b, "titel": "Vom Erdöl zum Kunststoff",
 "begriffe": ["Rohöl", "Spalten", "Baustein", "Riesenmolekül"],
 "items": [
  wort(1, b, "Beim Spalten werden grosse Moleküle …", "zerlegt",
       "In viele kleine gleiche Bausteine."),
  wahl(1, b, "Rohöl ist …", "ein Gemisch aus vielen Molekülen",
       ["ein einziger Stoff", "ein Metall", "ein Salz"],
       "Darum muss es getrennt werden."),
  wahl(2, b, "Ein Kunststoff-Molekül besteht aus …", "Tausenden von Atomen",
       ["etwa zehn Atomen", "zwei Atomen", "hundert Atomen"],
       "Darum der Name Riesenmolekül."),
  wahl(3, b, "Hart, weich oder elastisch wird ein Kunststoff durch …",
       "die Länge und den Bau der Ketten",
       ["die Farbe", "den Preis", "die Temperatur beim Spalten"],
       "Der Bau bestimmt die Eigenschaften."),
  wahl(4, b, "PET wird verwendet für …", "Flaschen",
       ["Folien", "Verpackungsschaum", "Steckdosen"],
       "Polyethylen dient für Folien."),
  reihe(1, b, "Bringe den Weg vom Erdöl zum Kunststoff in die richtige Reihenfolge.",
        ["Rohöl", "Spalten der grossen Moleküle", "gleiche kleine Bausteine",
         "Riesenmolekül aus langen Ketten"],
        "Vier nummerierte Schritte im Bild."),
 ]})

# -------------------------------------------------------- Metall-Recycling
b = "metall-recycling"
blaetter.append({
 "bild": b, "titel": "Recycling von Metallen",
 "begriffe": ["Recycling", "Stahl", "Kupfer", "Aluminium", "Schrott"],
 "items": [
  spot(1, b, "Zeige das Aluminium.", "Aluminium", 0.830, 0.500, 0.07,
       "Rechts aussen."),
  wort(1, b, "Beliebig oft einschmelzen ohne Qualitätsverlust lässt sich …",
       "Aluminium", "Rechts im Bild."),
  wahl(1, b, "Stahlschrott wird geschmolzen …", "mit einem Lichtbogen",
       ["mit flüssigem Stickstoff", "in der Sonne", "mit Säure"],
       "Zwischen zwei Graphit-Stäben."),
  wahl(2, b, "Flüssiger Stickstoff bei −196 °C macht beim Kupfer-Recycling …",
       "den Kunststoff spröde",
       ["das Kupfer weich", "den Schrott leichter",
        "das Metall flüssig"],
       "Danach lässt er sich absprengen."),
  wahl(3, b, "Aus 100 Smartphones lassen sich gewinnen …",
       "etwa 30 g Silber, 3 g Gold und 1 g Palladium",
       ["30 g Gold und 3 g Silber", "1 kg Gold",
        "nur Kupfer"],
       "Mehr als aus einer Tonne Erz."),
  wahl(4, b, "Recycling schont Rohstoffe, weil die Gewinnung aus Schrott …",
       "weit weniger Energie braucht",
       ["mehr Energie braucht", "gleich viel Energie braucht",
        "ohne Energie auskommt"],
       "Metallerze sind begrenzt."),
  wahl(5, b, "Weltweit recycelt werden rund … des Stahls.", "40 Prozent",
       ["5 Prozent", "80 Prozent", "100 Prozent"],
       "Im Bild bei Stahl vermerkt."),
 ]})

# --------------------------------------------------- Zusammensetzung der Luft
b = "luft-zusammensetzung"
blaetter.append({
 "bild": b, "titel": "Die Zusammensetzung der Luft",
 "begriffe": ["Stickstoff", "Sauerstoff", "Edelgase", "Kohlenstoffdioxid"],
 "items": [
  spot(1, b, "Zeige den Stickstoff.", "Stickstoff", 0.405, 0.354, 0.07,
       "Der weitaus grösste Teil."),
  spot(2, b, "Zeige den Sauerstoff.", "Sauerstoff", 0.833, 0.354, 0.07,
       "Der zweitgrösste Teil."),
  wort(1, b, "Den grössten Anteil der Luft bildet der …", "Stickstoff",
       "Rund 78 Prozent."),
  wort(2, b, "Der Anteil des Sauerstoffs beträgt rund … Prozent.", "21",
       "Genau 20,95 Prozent."),
  wahl(1, b, "Der Anteil des Kohlenstoffdioxids beträgt …", "0,04 %",
       ["4 %", "0,93 %", "21 %"],
       "Ein sehr kleiner Teil mit grosser Wirkung."),
  wahl(2, b, "Die Edelgase machen aus …", "0,93 %",
       ["9,3 %", "0,04 %", "21 %"],
       "Knapp ein Prozent."),
  wahl(3, b, "Alle Gase der Luft sind …", "farblos, geruchlos und geschmacklos",
       ["leicht riechbar", "farbig", "schwer und sichtbar"],
       "Darum sehen wir die Luft nicht."),
 ]})

# -------------------------------------------------------- Strukturformeln
b = "strukturformeln"
blaetter.append({
 "bild": b, "titel": "Strukturformeln",
 "begriffe": ["Strukturformel", "Bindungsstrich", "Doppelbindung"],
 "items": [
  wort(1, b, "Ein Strich in der Strukturformel steht für …",
       "ein gemeinsames Elektronenpaar", "Zwei Striche sind eine Doppelbindung."),
  wort(2, b, "Wie viele Bindungen bildet Sauerstoff?", "2",
       "Wasserstoff eine, Stickstoff drei, Kohlenstoff vier."),
  wahl(1, b, "Jedes Atom bildet so viele Bindungen, bis …",
       "seine Aussenschale voll ist",
       ["es schwer genug ist", "es neutral ist",
        "es ein Ion wird"],
       "Darum sind die Zahlen für jedes Element fest."),
  wahl(2, b, "Die Strukturformel von Methan zeigt …", "vier Striche am Kohlenstoff",
       ["zwei Striche am Kohlenstoff", "einen Strich am Kohlenstoff",
        "keine Striche"],
       "Zu jedem der vier Wasserstoff-Atome einer."),
  wahl(3, b, "Zwei Striche zwischen zwei Atomen bedeuten …", "eine Doppelbindung",
       ["zwei Moleküle", "zwei Atome", "eine Ionenbindung"],
       "Zwei gemeinsame Elektronenpaare."),
 ]})

# --------------------------------------------------------- Polymerisation
b = "polymerisation"
blaetter.append({
 "bild": b, "titel": "Die Polymerisation",
 "begriffe": ["Monomer", "Polymer", "Doppelbindung", "Katalysator",
              "Polyethen"],
 "items": [
  wort(1, b, "Die kleinen Bausteine heissen …", "Monomere",
       "Viele Ethen-Moleküle."),
  wort(2, b, "Die lange Kette heisst …", "Polymer",
       "Hier das Polyethen."),
  wahl(1, b, "Beim Reaktionsschritt werden die Doppelbindungen zu …",
       "Einfachbindungen",
       ["Dreifachbindungen", "Ionenbindungen", "Doppelbindungen"],
       "So können sich die Bausteine verbinden."),
  wahl(2, b, "Nötig für die Reaktion ist ein …", "Katalysator",
       ["Lösungsmittel", "Salz", "Kristall"],
       "Im Bild über dem Pfeil vermerkt."),
  wahl(3, b, "Das Polymer besteht aus …", "einer langen Kette aus Kohlenstoff-Atomen",
       ["einem Ring", "einzelnen Molekülen ohne Verbindung",
        "einem Gitter aus Ionen"],
       "Daran hängen die Wasserstoff-Atome."),
  reihe(1, b, "Bringe die Polymerisation in die richtige Reihenfolge.",
        ["viele Ethen-Moleküle mit Doppelbindung",
         "der Katalysator öffnet die Doppelbindungen",
         "die Bausteine verbinden sich",
         "eine lange Kette, das Polyethen"],
        "Von den Monomeren zum Polymer."),
 ]})

# ----------------------------------------------------- Kunststoff-Gruppen
b = "kunststoff-gruppen"
blaetter.append({
 "bild": b, "titel": "Die drei Gruppen der Kunststoffe",
 "begriffe": ["Thermoplast", "Elastomer", "Duroplast", "Querverbindung"],
 "items": [
  spot(1, b, "Zeige die Thermoplaste.", "Thermoplaste", 0.202, 0.173, 0.07,
       "Links aussen."),
  spot(2, b, "Zeige die Duroplaste.", "Duroplaste", 0.798, 0.173, 0.07,
       "Rechts aussen."),
  wort(1, b, "Beim Erwärmen erweichen die …", "Thermoplaste",
       "Beispiel: der Joghurtbecher."),
  wort(2, b, "Elastisch wie Gummi sind die …", "Elastomere",
       "Beispiel: die Matratze."),
  wahl(1, b, "Hart und spröde sind die …", "Duroplaste",
       ["Thermoplaste", "Elastomere", "Monomere"],
       "Beispiel: das Steckdosengehäuse."),
  wahl(2, b, "Ohne Querverbindungen …", "gleiten die Ketten beim Erwärmen aneinander vorbei",
       ["zerfallen die Ketten", "wird der Kunststoff hart",
        "entsteht ein Duroplast"],
       "Darum erweichen Thermoplaste."),
  wahl(3, b, "Viele Querverbindungen machen den Kunststoff …", "hart und spröde",
       ["weich", "elastisch", "durchsichtig"],
       "Wenige machen ihn elastisch."),
  wahl(4, b, "Der Joghurtbecher gehört zu den …", "Thermoplasten",
       ["Elastomeren", "Duroplasten", "Metallen"],
       "Er lässt sich beim Erwärmen formen."),
 ]})

# --------------------------------------------------------------- Hochofen
b = "hochofen"
blaetter.append({
 "bild": b, "titel": "Der Hochofen",
 "begriffe": ["Eisenerz", "Koks", "Kalk", "Roheisen", "Schlacke", "Gichtgas"],
 "items": [
  spot(1, b, "Zeige das Roheisen.", "Roheisen", 0.526, 0.814, 0.06,
       "Ganz unten im Ofen."),
  spot(2, b, "Zeige die Schlacke.", "Schlacke", 0.228, 0.773, 0.06,
       "Sie schwimmt über dem Eisen."),
  wort(1, b, "Eingefüllt werden oben Eisenerz, Kalk und …", "Koks",
       "Er liefert den Kohlenstoff."),
  wort(2, b, "Das Gestein bindet zu Schlacke der …", "Kalk",
       "So bleibt das Eisen rein."),
  wahl(1, b, "Dem Erz den Sauerstoff entreisst …", "Kohlenstoffmonoxid",
       ["Kohlenstoffdioxid", "Heissluft", "Kalk"],
       "In der Mitte des Ofens."),
  wahl(2, b, "Unten im Ofen herrschen …", "über 1500 Grad",
       ["rund 400 Grad", "rund 100 Grad", "rund 800 Grad"],
       "Dort schmilzt das Eisen."),
  wahl(3, b, "Die Reaktionsgleichung lautet …",
       "Eisenoxid + Kohlenstoffmonoxid → Eisen + Kohlenstoffdioxid",
       ["Eisen + Sauerstoff → Eisenoxid",
        "Eisenoxid + Kalk → Eisen + Schlacke",
        "Koks + Luft → Kohlenstoffdioxid"],
       "Unten im Bild."),
  wahl(4, b, "Das Gas, das oben abzieht, heisst …", "Gichtgas",
       ["Heissluft", "Schlacke", "Roheisen"],
       "Es trocknet und erwärmt die Füllung."),
 ]})

# --------------------------------------------------------- Smog, Inversion
b = "smog-inversion"
blaetter.append({
 "bild": b, "titel": "Smog und Inversionslage",
 "begriffe": ["Inversionslage", "Winter-Smog", "Sommer-Smog", "Ozon"],
 "items": [
  spot(1, b, "Zeige die warme Luft, die wie ein Deckel wirkt.", "Inversionslage",
       0.534, 0.339, 0.07, "Rechts über der kalten Luft."),
  wort(1, b, "Der Sommer-Smog besteht vor allem aus …", "Ozon",
       "Es entsteht bei starker Sonneneinstrahlung."),
  wahl(1, b, "Bei normaler Lage …", "steigt die warme Luft am Boden auf",
       ["bleibt die Luft am Boden liegen",
        "liegt warme Luft über kalter", "regnet es immer"],
       "Sie nimmt den Schmutz mit."),
  wahl(2, b, "Bei einer Inversionslage …", "bleibt die kalte Luft am Boden liegen",
       ["steigt die kalte Luft auf", "weht starker Wind",
        "ist die Luft besonders sauber"],
       "Mit ihr bleibt der Schmutz."),
  wahl(3, b, "Winter-Smog entsteht …", "bei einer Inversionslage",
       ["bei Sturm", "bei starkem Regen", "im Sommer"],
       "Die warme Luft wirkt wie ein Deckel."),
 ]})

kap = {"id": "nt-kap18", "fach": "Natur und Technik", "kapitel": 18,
       "titel": "Natürliche Ressourcen", "blaetter": blaetter}

if __name__ == '__main__':
    print(sum(len(x["items"]) for x in blaetter), 'Aufgaben')
