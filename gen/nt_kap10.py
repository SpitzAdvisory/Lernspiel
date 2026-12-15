# -*- coding: utf-8 -*-
"""Baut nt/kapitel-10.json, «Chemische Reaktionen».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Die Zeigepunkte stammen aus
gen/nt_svg_punkte.py.
"""
import json, os

K = "k10"


def spot(i, bild, prompt, begriff, x, y, r=0.05, hint=None):
    return {"id": "%s-%s-ort%d" % (K, bild, i), "type": "spot", "prompt": prompt,
            "spot": {"x": x, "y": y, "r": r}, "begriff": begriff,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}


def wort(i, bild, prompt, antwort, hint=None):
    return {"id": "%s-%s-wort%d" % (K, bild, i), "type": "input", "prompt": prompt,
            "answer": antwort, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}


def wahl(i, bild, prompt, richtig, falsch, hint=None):
    return {"id": "%s-%s-frage%d" % (K, bild, i), "type": "single", "prompt": prompt,
            "options": [richtig] + falsch, "correct": richtig,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}


def mehr(i, bild, prompt, richtig, falsch, hint=None):
    return {"id": "%s-%s-mehr%d" % (K, bild, i), "type": "multi", "prompt": prompt,
            "options": list(richtig) + list(falsch), "correct": list(richtig),
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}


def reihe(i, bild, prompt, folge, hint=None):
    return {"id": "%s-%s-reihe%d" % (K, bild, i), "type": "order", "prompt": prompt,
            "order": folge, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}


blaetter = []

# ------------------------------------------------------- Der Energieberg
b = "energieberg"
blaetter.append({
 "bild": b, "titel": "Der Energieberg",
 "begriffe": ["Aktivierungsenergie", "Ausgangsstoffe", "Reaktionsprodukte",
              "exotherme Reaktion", "endotherme Reaktion"],
 "items": [
  spot(1, b, "Zeige die Kugel bei den Ausgangsstoffen.", "Ausgangsstoffe",
       0.098, 0.430, 0.05, "Links am Fuss des Bergs."),
  spot(2, b, "Zeige die Kugel auf dem Gipfel.", "Aktivierungsenergie",
       0.272, 0.218, 0.05, "Ganz oben, bevor es hinuntergeht."),
  spot(3, b, "Zeige die Kugel bei den Reaktionsprodukten.", "Reaktionsprodukte",
       0.449, 0.627, 0.05, "Rechts unten, tiefer als der Start."),
  wort(1, b, "Die Energie, die eine Reaktion zum Anlaufen braucht, heisst …",
       "Aktivierungsenergie", "Der Berg im Bild steht dafür."),
  wort(2, b, "Eine Reaktion, die Energie abgibt, nennt man …", "exotherm",
       "Die Reaktionsprodukte liegen tiefer als die Ausgangsstoffe."),
  wort(3, b, "Eine Reaktion, die Energie aufnimmt, nennt man …", "endotherm",
       "Die Reaktionsprodukte liegen höher als die Ausgangsstoffe."),
  wahl(1, b, "Ohne Aktivierungsenergie …", "läuft die Reaktion gar nicht an",
       ["läuft die Reaktion langsamer ab", "wird mehr Energie frei",
        "entstehen andere Produkte"],
       "Die Kugel bleibt am Fuss des Bergs liegen."),
  wahl(2, b, "Das Streichholz am Kerzendocht liefert …", "die Aktivierungsenergie",
       ["die ganze Energie der Reaktion", "den Brennstoff", "den Sauerstoff"],
       "Danach brennt die Kerze von allein weiter."),
  wahl(3, b, "Bei einer exothermen Reaktion wird die Umgebung …", "wärmer",
       ["kälter", "schwerer", "leichter"],
       "Die frei werdende Energie geht an die Umgebung."),
  wahl(4, b, "Ein Kühlbeutel aus der Apotheke wird beim Kneten kalt. Die Reaktion darin ist …",
       "endotherm", ["exotherm", "ohne Energieumsatz", "eine Verbrennung"],
       "Er nimmt Energie aus der Umgebung auf."),
  wahl(5, b, "Die Höhe des Bergs sagt etwas aus über …",
       "die nötige Aktivierungsenergie",
       ["die Masse der Stoffe", "die Zahl der Atome", "die Temperatur der Produkte"],
       "Je höher der Berg, desto schwerer läuft die Reaktion an."),
  mehr(1, b, "Welche Vorgänge sind exotherm? Wähle alle aus.",
       ["Holz verbrennt", "Eisen rostet", "Magnesium verbrennt"],
       ["Wasser verdampft", "Kalkstein wird gebrannt"],
       "Exotherm heisst: Energie wird frei."),
 ]})

# -------------------------------------------------- Erhaltung der Masse
b = "massenerhaltung"
blaetter.append({
 "bild": b, "titel": "Die Masse bleibt erhalten",
 "begriffe": ["Gesetz von der Erhaltung der Masse", "offene Apparatur",
              "geschlossene Apparatur", "Lavoisier"],
 "items": [
  wort(1, b, "In einer geschlossenen Apparatur bleibt bei jeder chemischen Reaktion die … gleich.",
       "Masse", "Nichts entweicht und nichts kommt hinzu."),
  wort(2, b, "Der Forscher, der das Gesetz mit der Waage fand, heisst …",
       "Lavoisier", "Antoine L. Lavoisier, 1743 bis 1794."),
  wahl(1, b, "In der offenen Apparatur nimmt die Masse ab, weil …",
       "gasförmige Produkte in die Luft entweichen",
       ["Masse verschwindet", "die Waage ungenau wird",
        "sich die Stoffe auflösen"],
       "Kohlenstoffdioxid und Wasserdampf sind Gase."),
  wahl(2, b, "Ein Stück Eisen rostet an der Luft. Seine Masse …",
       "nimmt zu", ["nimmt ab", "bleibt genau gleich", "halbiert sich"],
       "Sauerstoff aus der Luft lagert sich an."),
  wahl(3, b, "Eine Kerze brennt unter einer verschlossenen Glocke. Die Gesamtmasse …",
       "bleibt gleich", ["nimmt ab", "nimmt zu", "wird zuerst grösser, dann kleiner"],
       "Unter der Glocke kann nichts entweichen."),
  wahl(4, b, "Das Gesetz von der Erhaltung der Masse gilt …",
       "bei jeder chemischen Reaktion",
       ["nur bei Verbrennungen", "nur bei geschlossenen Gefässen",
        "nur bei festen Stoffen"],
       "Atome gehen bei einer Reaktion nie verloren."),
  wahl(5, b, "Warum geht bei einer Reaktion nie Masse verloren?",
       "Die Atome werden nur neu angeordnet",
       ["Die Atome werden kleiner", "Es entstehen neue Atome",
        "Die Waage gleicht es aus"],
       "Vor und nach der Reaktion sind dieselben Atome da."),
  mehr(1, b, "Welche Angaben gehören zur geschlossenen Apparatur? Wähle alle aus.",
       ["Die Anzeige der Waage verändert sich nicht",
        "Nichts entweicht und nichts kommt hinzu"],
       ["Die Masse nimmt ab", "Wasserdampf entweicht in die Luft"],
       "Rechts im Bild."),
  reihe(1, b, "Bringe Lavoisiers Vorgehen in die richtige Reihenfolge.",
        ["die Stoffe vor der Reaktion wägen",
         "die Apparatur verschliessen",
         "die Reaktion ablaufen lassen",
         "die Stoffe nach der Reaktion wägen",
         "die beiden Massen vergleichen"],
        "Gewogen wird vorher und nachher."),
 ]})

# ----------------------------------------------- Die Reaktionsgleichung
b = "reaktionsgleichung"
blaetter.append({
 "bild": b, "titel": "Die Reaktionsgleichung",
 "begriffe": ["Reaktionsschema", "chemische Formel", "Koeffizient",
              "Ausgleichen", "Edukt", "Produkt"],
 "items": [
  spot(1, b, "Zeige den Schritt, in dem die Namen durch Formeln ersetzt werden.",
       "Namen durch Formeln ersetzen", 0.300, 0.614, 0.07,
       "Schritt 2 in der Tabelle."),
  spot(2, b, "Zeige die fertige Reaktionsgleichung.", "4 Fe + 3 O2 → 2 Fe2O3",
       0.500, 0.930, 0.05, "Ganz unten, nach dem letzten Schritt."),
  wort(1, b, "Die Zahl vor einer Formel heisst …", "Koeffizient",
       "Nur sie darf beim Ausgleichen verändert werden."),
  wort(2, b, "Die Formel von Kohlenstoffdioxid lautet …", "CO2",
       "Ein Kohlenstoff-Atom und zwei Sauerstoff-Atome."),
  wort(3, b, "Wie viele Sauerstoff-Atome stehen links in 3 O2?", "6",
       "Drei mal zwei."),
  wahl(1, b, "Beim Ausgleichen einer Gleichung darf man verändern …",
       "nur die Zahlen vor den Formeln",
       ["die Formeln selbst", "die Pfeilrichtung", "die Namen der Stoffe"],
       "Eine veränderte Formel wäre ein anderer Stoff."),
  wahl(2, b, "Eine Reaktionsgleichung stimmt, wenn …",
       "links und rechts von jeder Atomsorte gleich viele Atome stehen",
       ["die Zahl der Formeln gleich ist",
        "links mehr Atome stehen als rechts",
        "alle Koeffizienten gleich sind"],
       "Dafür zählt man Atomsorte für Atomsorte."),
  wahl(3, b, "In 2 Fe2O3 stecken insgesamt …", "4 Eisen-Atome und 6 Sauerstoff-Atome",
       ["2 Eisen-Atome und 3 Sauerstoff-Atome",
        "4 Eisen-Atome und 3 Sauerstoff-Atome",
        "2 Eisen-Atome und 6 Sauerstoff-Atome"],
       "Der Koeffizient 2 gilt für die ganze Formel."),
  wahl(4, b, "Die Stoffe links vom Pfeil heissen …", "Ausgangsstoffe",
       ["Reaktionsprodukte", "Katalysatoren", "Koeffizienten"],
       "Der Pfeil zeigt von ihnen weg."),
  wahl(5, b, "Kohlenstoff verbrennt zu Kohlenstoffdioxid. Die Gleichung lautet …",
       "C + O2 → CO2", ["C + O → CO2", "C + 2 O2 → CO2", "CO2 → C + O2"],
       "Links 1 C und 2 O, rechts 1 C und 2 O."),
  reihe(1, b, "Bringe die Schritte zum Aufstellen einer Gleichung in die richtige Reihenfolge.",
        ["das Reaktionsschema aufschreiben",
         "die Namen durch Formeln ersetzen",
         "die Atome jeder Sorte zählen",
         "die erste Atomsorte ausgleichen",
         "die zweite Atomsorte ausgleichen"],
        "Zuerst die Wörter, dann die Formeln, dann die Zahlen."),
 ]})

# -------------------------------------------------------- Kalk-Kreislauf
b = "kalk-kreislauf"
blaetter.append({
 "bild": b, "titel": "Der Kalk-Kreislauf",
 "begriffe": ["Kalkstein", "Branntkalk", "Löschkalk", "Kalk brennen",
              "Kalk löschen", "Abbinden"],
 "items": [
  spot(1, b, "Zeige den Kalkstein.", "Kalkstein", 0.490, 0.214, 0.07,
       "Oben im Kreislauf."),
  spot(2, b, "Zeige den Branntkalk.", "Branntkalk", 0.757, 0.637, 0.07,
       "Rechts unten, nach dem Brennen."),
  spot(3, b, "Zeige den Löschkalk.", "Löschkalk", 0.224, 0.637, 0.07,
       "Links unten, nach dem Löschen."),
  wort(1, b, "Der chemische Name von Kalkstein lautet …", "Calciumcarbonat",
       "Die Formel ist CaCO3."),
  wort(2, b, "Beim Brennen von Kalkstein entweicht …", "Kohlenstoffdioxid",
       "Zurück bleibt Calciumoxid."),
  wort(3, b, "Der chemische Name von Branntkalk lautet …", "Calciumoxid",
       "Die Formel ist CaO."),
  wahl(1, b, "Kalk wird gebrannt …", "im Ofen bei rund 1000 °C",
       ["in kaltem Wasser", "an der Luft bei Zimmertemperatur",
        "unter Druck ohne Wärme"],
       "Dafür braucht es viel Energie."),
  wahl(2, b, "Beim Löschen von Branntkalk …", "wird Wärme frei",
       ["wird es kalt", "entsteht Kohlenstoffdioxid", "verändert sich nichts"],
       "Die Reaktion ist kräftig exotherm."),
  wahl(3, b, "Beim Abbinden des Mörtels nimmt der Kalk … auf.",
       "Kohlenstoffdioxid aus der Luft",
       ["Sauerstoff aus der Luft", "Stickstoff aus der Luft", "Wasser aus dem Boden"],
       "So entsteht wieder Kalkstein."),
  wahl(4, b, "Der Kreislauf heisst Kreislauf, weil am Ende wieder … vorliegt.",
       "Kalkstein", ["Branntkalk", "Löschkalk", "Kohlenstoffdioxid"],
       "Der Ausgangsstoff entsteht neu."),
  mehr(1, b, "Woraus besteht Kalkmörtel? Wähle alle aus.",
       ["gemahlener Löschkalk", "Sand", "Wasser"],
       ["Branntkalk", "Kohlenstoffdioxid"],
       "Drei Bestandteile."),
  reihe(1, b, "Bringe den Kalk-Kreislauf in die richtige Reihenfolge.",
        ["Kalkstein", "Kalk brennen", "Branntkalk", "Kalk löschen",
         "Löschkalk", "Abbinden"],
        "Zuerst der Ofen, dann das Wasser, dann die Luft."),
 ]})

# ----------------------------------------------- Wertigkeiten und Formeln
b = "wertigkeiten"
blaetter.append({
 "bild": b, "titel": "Wertigkeiten und Formeln",
 "begriffe": ["Elementsymbol", "Wertigkeit", "chemische Formel", "Index"],
 "items": [
  spot(1, b, "Zeige das Elementsymbol für Sauerstoff.", "O", 0.396, 0.289, 0.05,
       "Zweites Feld von links."),
  spot(2, b, "Zeige das Elementsymbol für Kohlenstoff.", "C", 0.842, 0.289, 0.05,
       "Ganz rechts, mit vier Armen."),
  spot(3, b, "Zeige die Formel von Ammoniak.", "NH₃", 0.742, 0.920, 0.05,
       "Unter dem Stickstoff mit seinen drei Wasserstoff-Atomen."),
  wort(1, b, "Das Elementsymbol für Wasserstoff lautet …", "H",
       "Ein einzelner Buchstabe."),
  wort(2, b, "Die Zahl der Arme eines Elements heisst …", "Wertigkeit",
       "Sauerstoff hat zwei davon."),
  wort(3, b, "Wie viele Arme hat Stickstoff?", "3",
       "Darum bindet er drei Wasserstoff-Atome."),
  wahl(1, b, "Wasser hat die Formel H2O, weil Sauerstoff …",
       "zwei Arme hat und je einen Wasserstoff bindet",
       ["schwerer ist als Wasserstoff", "zwei Kerne hat",
        "immer in Paaren vorkommt"],
       "Jeder Arm braucht einen Partner."),
  wahl(2, b, "Die kleine Zahl rechts unten in einer Formel heisst …", "Index",
       ["Koeffizient", "Wertigkeit", "Ordnungszahl"],
       "Sie zählt die Atome dieser Sorte in der Formel."),
  wahl(3, b, "Methan besteht aus einem Kohlenstoff und vier Wasserstoff. Seine Formel lautet …",
       "CH4", ["C4H", "CH2", "C2H4"],
       "Kohlenstoff hat vier Arme."),
  wahl(4, b, "Ein Elementsymbol mit zwei Buchstaben wird geschrieben …",
       "der erste gross, der zweite klein",
       ["beide gross", "beide klein", "der erste klein, der zweite gross"],
       "So wie Fe für Eisen."),
  mehr(1, b, "Welche Aussagen über die Wertigkeit stimmen? Wähle alle aus.",
       ["Wasserstoff hat einen Arm", "Sauerstoff hat zwei Arme",
        "Kohlenstoff hat vier Arme"],
       ["Stickstoff hat zwei Arme", "Jedes Element hat vier Arme"],
       "Die vier Felder oben im Bild."),
 ]})

kap = {"id": "nt-kap10", "fach": "Natur und Technik", "kapitel": 10,
       "titel": "Chemische Reaktionen", "blaetter": blaetter}

if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', 'nt', 'kapitel-10.json')
    with open(ziel, 'w', encoding='utf-8') as f:
        json.dump(kap, f, ensure_ascii=False, indent=1)
    n = sum(len(b["items"]) for b in blaetter)
    print('%d Blaetter, %d Aufgaben' % (len(blaetter), n))
