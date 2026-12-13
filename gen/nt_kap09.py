# -*- coding: utf-8 -*-
"""Baut nt/kapitel-09.json, «Atombau und Periodensystem».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json).
"""
import json, os

def spot(i, bild, prompt, begriff, x, y, r=0.05, hint=None):
    return {"id": "k09-%s-ort%d" % (bild, i), "type": "spot", "prompt": prompt,
            "spot": {"x": x, "y": y, "r": r}, "begriff": begriff,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def wort(i, bild, prompt, antwort, hint=None):
    return {"id": "k09-%s-wort%d" % (bild, i), "type": "input", "prompt": prompt,
            "answer": antwort, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def wahl(i, bild, prompt, richtig, falsch, hint=None):
    return {"id": "k09-%s-frage%d" % (bild, i), "type": "single", "prompt": prompt,
            "options": [richtig] + falsch, "correct": richtig,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def reihe(i, bild, prompt, folge, hint=None):
    return {"id": "k09-%s-reihe%d" % (bild, i), "type": "order", "prompt": prompt,
            "order": folge, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

blaetter = []

# ------------------------------------------------------- Kern und Huelle
b = "kern-huelle"
blaetter.append({
 "bild": b, "titel": "Das Kern-Hülle-Modell",
 "begriffe": ["Atomkern", "Atomhülle", "Proton", "Neutron", "Elektron",
              "Elementarladung", "Massenzahl"],
 "items": [
  spot(1, b, "Zeige den Atomkern.", "Atomkern", 0.375, 0.536, 0.05,
       "Er sitzt winzig in der Mitte."),
  spot(2, b, "Zeige ein Elektron.", "Elektron", 0.538, 0.418, 0.025,
       "Die kleinen Kugeln aussen."),
  spot(3, b, "Zeige die Atomhülle.", "Atomhülle", 0.271, 0.679, 0.035,
       "Der weite Bereich um den Kern, in dem sich die Elektronen bewegen."),
  wort(1, b, "Positiv geladen ist im Atomkern das …", "Proton",
       "Es trägt eine positive Elementarladung."),
  wort(2, b, "Ohne Ladung ist im Atomkern das …", "Neutron",
       "Seine Masse beträgt wie beim Proton etwa 1 u."),
  wort(3, b, "Negativ geladen ist in der Atomhülle das …", "Elektron",
       "Seine Masse ist rund zweitausendmal kleiner als die eines Protons."),
  wort(4, b, "Protonen und Neutronen zusammen ergeben die …", "Massenzahl",
       "Sie steht links oben neben dem Elementsymbol."),
  wahl(1, b, "Fast die ganze Masse eines Atoms steckt …", "im Atomkern",
       ["in der Atomhülle", "in den Elektronen", "gleichmässig verteilt"],
       "Elektronen tragen kaum etwas bei."),
  wahl(2, b, "Ein Atom ist nach aussen neutral, weil es …",
       "gleich viele Protonen wie Elektronen hat",
       ["keine Ladungen hat", "mehr Neutronen als Protonen hat",
        "nur Neutronen im Kern hat"],
       "Die Ladungen gleichen sich aus."),
  wahl(3, b, "Rutherford beschoss eine Goldfolie. Die meisten Teilchen …",
       "gingen geradewegs hindurch", ["prallten alle ab",
       "blieben in der Folie stecken", "wurden alle umgelenkt"],
       "Daraus schloss er, dass Atome grösstenteils leer sind."),
  wahl(4, b, "Das Wasserstoff-Atom besteht aus …", "einem Proton und einem Elektron",
       ["einem Proton und einem Neutron", "zwei Protonen und zwei Elektronen",
        "einem Neutron und einem Elektron"],
       "Es ist das Atom mit dem einfachsten Aufbau."),
  wahl(5, b, "Ein Helium-Atom hat die Masse 4 u, seine zwei Protonen aber nur 2 u. Im Kern stecken darum noch …",
       "zwei Neutronen", ["zwei Elektronen", "zwei weitere Protonen",
       "vier Elektronen"],
       "Neutronen haben Masse, aber keine Ladung."),
 ]})

# ------------------------------------------------------ Atome im Modell
b = "atome-im-modell"
blaetter.append({
 "bild": b, "titel": "Atome im Schalenmodell",
 "begriffe": ["Schale", "Aussenelektron", "Protonenzahl", "Ordnungszahl"],
 "items": [
  wort(1, b, "Die Zahl im Kern eines Atommodells ist die …", "Protonenzahl",
       "Sie ist für jedes Element eine andere."),
  wort(2, b, "Höchstens zwei Elektronen fasst die … Schale.", "innerste",
       "Die zweite und die dritte fassen je acht."),
  wort(3, b, "Das Verhalten eines Atoms bestimmen die Elektronen der … Schale.",
       "äussersten", "Sie heissen Aussenelektronen."),
  wahl(1, b, "Kohlenstoff hat 6 Protonen. In der äussersten Schale sitzen …",
       "4 Elektronen", ["2 Elektronen", "6 Elektronen", "8 Elektronen"],
       "Zwei sitzen innen, der Rest aussen."),
  wahl(2, b, "Natrium hat 11 Protonen. Die Schalen sind besetzt mit …",
       "2, 8 und 1 Elektronen", ["2, 8 und 2 Elektronen", "8, 2 und 1 Elektronen",
       "2, 9 Elektronen"],
       "Von innen nach aussen gezählt."),
  wahl(3, b, "Sauerstoff hat 8 Protonen. Darum hat ein neutrales Sauerstoff-Atom …",
       "8 Elektronen", ["6 Elektronen", "16 Elektronen", "2 Elektronen"],
       "Ein Atom ist nach aussen neutral."),
  wahl(4, b, "Helium hat zwei Elektronen. Seine innerste Schale ist damit …",
       "voll", ["halb besetzt", "leer", "überfüllt"],
       "Mehr als zwei fasst sie nicht."),
  reihe(1, b, "Ordne die Atome nach steigender Protonenzahl.",
        ["Wasserstoff", "Helium", "Kohlenstoff", "Sauerstoff", "Natrium"],
        "Wasserstoff ist das einfachste Atom."),
 ]})

# ------------------------------------------------ Element und Verbindung
b = "element-verbindung"
blaetter.append({
 "bild": b, "titel": "Elemente, Verbindungen und das Reaktionsschema",
 "begriffe": ["Element", "Verbindung", "Reinstoff", "Elementsymbol",
              "chemische Formel", "Ausgangsstoff", "Edukt", "Reaktionsprodukt"],
 "items": [
  wort(1, b, "Ein Reinstoff aus lauter gleichen Atomen heisst …", "Element",
       "Eisen und Schwefel sind Beispiele."),
  wort(2, b, "Ein Reinstoff aus verschiedenen Atomen heisst …", "Verbindung",
       "Wasser ist ein Beispiel."),
  wort(3, b, "Die Stoffe, die miteinander reagieren, heissen Ausgangsstoffe oder …",
       "Edukte", "Sie stehen links im Reaktionsschema."),
  wort(4, b, "Die Stoffe, die neu entstehen, heissen …", "Reaktionsprodukte",
       "Sie stehen rechts im Reaktionsschema."),
  wort(5, b, "Das Elementsymbol von Kupfer lautet …", "Cu",
       "Es kommt vom lateinischen Cuprum."),
  wort(6, b, "Das Elementsymbol von Kohlenstoff lautet …", "C",
       "Es kommt vom lateinischen Carboneum."),
  wort(7, b, "Die chemische Formel von Wasser lautet …", "H2O",
       "Zwei Wasserstoff-Atome und ein Sauerstoff-Atom."),
  wahl(1, b, "Wasser ist …", "eine Verbindung",
       ["ein Element", "ein Gemisch", "ein Stoffgemisch"],
       "Ein Wasser-Teilchen besteht aus zwei Atomsorten."),
  wahl(2, b, "Eisen ist …", "ein Element",
       ["eine Verbindung", "ein Gemisch", "ein Reaktionsprodukt"],
       "Es besteht aus lauter gleichen Atomen."),
  wahl(3, b, "Im Reaktionsschema wird der Pfeil gelesen als …", "reagieren zu",
       ["ist gleich", "und", "wird gemischt mit"],
       "Das Plus-Zeichen steht für «und»."),
  wahl(4, b, "Reagiert ein Metall mit Schwefel, entsteht …", "ein Metallsulfid",
       ["ein Metalloxid", "ein Salz aus Chlor", "ein Element"],
       "Die Endung «-sulfid» verrät den Schwefel."),
  wahl(5, b, "Bei einer chemischen Reaktion bleiben die Atome …",
       "gleich und ordnen sich neu", ["teilweise verloren",
       "zu neuen Atomen umgebaut", "ohne Masse"],
       "Dalton stellte das fest."),
  wahl(6, b, "Eisen und Schwefel reagieren im Verhältnis …", "1 : 1",
       ["2 : 1", "1 : 2", "3 : 2"],
       "Auf ein Eisen-Atom kommt ein Schwefel-Atom."),
  reihe(1, b, "Ordne das Reaktionsschema von links nach rechts.",
        ["Zink", "+", "Schwefel", "⟶", "Zinksulfid"],
        "Links die Ausgangsstoffe, rechts das Reaktionsprodukt."),
 ]})

# ---------------------------------------------------------------- Isotope
b = "isotope"
blaetter.append({
 "bild": b, "titel": "Isotope",
 "begriffe": ["Isotop", "Protonenzahl", "Neutronenzahl", "Massenzahl"],
 "items": [
  wort(1, b, "Atome mit gleicher Protonenzahl und verschiedener Neutronenzahl heissen …",
       "Isotope", "Sie gehören zum selben Element."),
  wort(2, b, "Alle drei Kohlenstoff-Isotope haben … Protonen.", "6",
       "Die Protonenzahl bestimmt das Element."),
  wort(3, b, "Kohlenstoff-14 hat … Neutronen.", "8",
       "Massenzahl minus Protonenzahl."),
  wahl(1, b, "Isotope unterscheiden sich …", "nur in der Masse",
       ["im Element", "in der Protonenzahl", "in der Zahl der Elektronen"],
       "Die Neutronen machen den Unterschied."),
  wahl(2, b, "Kohlenstoff-13 hat …", "6 Protonen und 7 Neutronen",
       ["7 Protonen und 6 Neutronen", "13 Protonen", "6 Protonen und 6 Neutronen"],
       "Die Zahl im Namen ist die Massenzahl."),
  wahl(3, b, "Welches Teilchen bestimmt, um welches Element es sich handelt?",
       "das Proton", ["das Neutron", "das Elektron", "die Masse"],
       "Die Protonenzahl ist die Ordnungszahl."),
 ]})

# -------------------------------------------------------- Periodensystem
b = "periodensystem"
blaetter.append({
 "bild": b, "titel": "Das Periodensystem der Elemente",
 "begriffe": ["Hauptgruppe", "Periode", "Ordnungszahl", "Alkalimetall",
              "Halogen", "Edelgas", "Aussenelektron"],
 "items": [
  spot(1, b, "Zeige das Element Wasserstoff.", "Wasserstoff", 0.137, 0.325, 0.04,
       "Es steht allein in der 1. Periode links."),
  spot(2, b, "Zeige ein Edelgas der 3. Periode.", "Argon", 0.837, 0.612, 0.04,
       "Die VIII. Hauptgruppe steht ganz rechts."),
  spot(3, b, "Zeige das Element Natrium.", "Natrium", 0.137, 0.612, 0.04,
       "Es ist ein Alkalimetall in der 3. Periode."),
  spot(4, b, "Zeige ein Halogen der 3. Periode.", "Chlor", 0.737, 0.612, 0.04,
       "Die VII. Hauptgruppe ist die zweitletzte Spalte."),
  spot(5, b, "Zeige das Element Kohlenstoff.", "Kohlenstoff", 0.437, 0.468, 0.04,
       "Es hat die Ordnungszahl 6."),
  wort(1, b, "Die senkrechten Spalten des Periodensystems heissen …", "Hauptgruppen",
       "Sie tragen die römischen Ziffern I bis VIII."),
  wort(2, b, "Die waagrechten Zeilen heissen …", "Perioden",
       "Sie werden mit 1, 2, 3 nummeriert."),
  wort(3, b, "Die fortlaufende Nummer eines Elements heisst …", "Ordnungszahl",
       "Sie steht beim Elementsymbol."),
  wort(4, b, "Die Elemente der I. Hauptgruppe heissen …", "Alkalimetalle",
       "Sie reagieren heftig mit Wasser."),
  wort(5, b, "Die Elemente der VII. Hauptgruppe heissen …", "Halogene",
       "Der Name bedeutet Salzbildner."),
  wort(6, b, "Die Elemente der VIII. Hauptgruppe heissen …", "Edelgase",
       "Sie sind reaktionsträge."),
  wahl(1, b, "Die Hauptgruppe gibt an …", "die Zahl der Aussenelektronen",
       ["die Zahl der Schalen", "die Masse des Atoms", "die Zahl der Neutronen"],
       "Die Punkte unten in jedem Feld zeigen sie."),
  wahl(2, b, "Die Periode gibt an …", "die Zahl der besetzten Schalen",
       ["die Zahl der Aussenelektronen", "die Ordnungszahl",
        "die Zahl der Protonen"],
       "Die Zeile zählt die Schalen."),
  wahl(3, b, "Elemente derselben Hauptgruppe …", "verhalten sich chemisch ähnlich",
       ["haben dieselbe Masse", "haben gleich viele Neutronen",
        "stehen in derselben Zeile"],
       "Darum stehen sie untereinander."),
  wahl(4, b, "Zu den Halogenen gehören …", "Fluor, Chlor, Brom und Iod",
       ["Lithium, Natrium und Kalium", "Helium, Neon und Argon",
        "Eisen, Kupfer und Zink"],
       "Alle vier sind Nichtmetalle."),
  wahl(5, b, "Das reaktionsfreudigste Element der Halogene ist …", "Fluor",
       ["Chlor", "Brom", "Iod"],
       "Von Fluor bis Iod nimmt die Heftigkeit ab."),
  wahl(6, b, "Reagiert Chlor mit Natrium, entsteht …", "Kochsalz",
       ["Wasser", "Eisensulfid", "ein Edelgas"],
       "Halogene bilden mit Metallen Salze."),
  wahl(7, b, "Mendelejew liess in seinem System Lücken, weil er …",
       "noch unentdeckte Elemente erwartete",
       ["sich verrechnet hatte", "Platz sparen wollte",
        "die Edelgase nicht mochte"],
       "Gallium füllte später eine davon."),
  wahl(8, b, "Die meisten der über hundert Elemente sind …", "Metalle",
       ["Nichtmetalle", "Halbmetalle", "Edelgase"],
       "Nichtmetalle und Halbmetalle sind in der Minderzahl."),
  reihe(1, b, "Ordne die Elemente der 2. Periode nach steigender Ordnungszahl.",
        ["Lithium", "Beryllium", "Bor", "Kohlenstoff", "Stickstoff", "Sauerstoff"],
        "Lithium hat die Ordnungszahl 3."),
 ]})

kap = {"id": "nt-kap09", "fach": "Natur und Technik", "kapitel": 9,
       "titel": "Atombau und Periodensystem", "blaetter": blaetter}

ziel = os.path.join(os.path.dirname(__file__), '..', 'nt', 'kapitel-09.json')
with open(ziel, 'w', encoding='utf-8') as f:
    json.dump(kap, f, ensure_ascii=False, indent=1)
print('%d Blaetter, %d Aufgaben' % (len(blaetter), sum(len(b['items']) for b in blaetter)))
