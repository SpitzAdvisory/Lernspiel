# -*- coding: utf-8 -*-
"""Baut nt/kapitel-08.json, «Wachstum von Pflanzen».

Die Aufgaben sind eigene Formulierungen zur Sache. Gezeichnet wird nichts
nach: die Blaetter greifen auf die vorhandenen Zeichnungen zurueck, die
in bilder/_index.json dem Kapitel bereits zugeordnet sind.
"""
import json, os

def spot(i, bild, prompt, begriff, x, y, r=0.05, hint=None):
    return {"id": "k08-%s-ort%d" % (bild, i), "type": "spot", "prompt": prompt,
            "spot": {"x": x, "y": y, "r": r}, "begriff": begriff,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def wort(i, bild, prompt, antwort, hint=None):
    return {"id": "k08-%s-wort%d" % (bild, i), "type": "input", "prompt": prompt,
            "answer": antwort, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def wahl(i, bild, prompt, richtig, falsch, hint=None):
    return {"id": "k08-%s-frage%d" % (bild, i), "type": "single", "prompt": prompt,
            "options": [richtig] + falsch, "correct": richtig,
            "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

def reihe(i, bild, prompt, folge, hint=None):
    return {"id": "k08-%s-reihe%d" % (bild, i), "type": "order", "prompt": prompt,
            "order": folge, "hints": [hint] if hint else [],
            "image": {"path": "bilder/%s.svg" % bild}}

blaetter = []

# ---------------------------------------------------------------- Zellen
b = "zellen"
blaetter.append({
 "bild": b, "titel": "Pflanzenzelle und Tierzelle",
 "begriffe": ["Zellwand", "Zellmembran", "Zellplasma", "Zellkern", "Vakuole",
              "Chloroplast", "Mitochondrium", "Zellorganell"],
 "items": [
  spot(1, b, "Zeige die Zellwand.", "Zellwand", 0.264, 0.145, 0.022,
       "Sie liegt ganz aussen und nur die Pflanzenzelle hat sie."),
  spot(2, b, "Zeige die Zellmembran der Tierzelle.", "Zellmembran", 0.891, 0.331, 0.025,
       "Sie schliesst die Zelle nach aussen ab."),
  spot(3, b, "Zeige den Zellkern der Pflanzenzelle.", "Zellkern", 0.155, 0.262, 0.035,
       "Er ist das grösste Organell und steuert die Zelle."),
  spot(4, b, "Zeige die Vakuole.", "Vakuole", 0.294, 0.325, 0.045,
       "Sie nimmt in der Pflanzenzelle viel Platz ein."),
  spot(5, b, "Zeige einen Chloroplasten.", "Chloroplast", 0.351, 0.206, 0.028,
       "Die grünen Körnchen gibt es nur in der Pflanzenzelle."),
  spot(6, b, "Zeige ein Mitochondrium der Pflanzenzelle.", "Mitochondrium", 0.16, 0.451, 0.028,
       "Dort gewinnt die Zelle Energie."),
  spot(7, b, "Zeige den Zellkern der Tierzelle.", "Zellkern", 0.703, 0.276, 0.035,
       "Die Tierzelle steht rechts."),
  spot(8, b, "Zeige das Zellplasma der Tierzelle.", "Zellplasma", 0.638, 0.355, 0.025,
       "Die gelartige Masse, in der die Organellen liegen."),
  wort(1, b, "Stabil wird die Pflanzenzelle durch die …", "Zellwand",
       "Sie besteht hauptsächlich aus Cellulose."),
  wort(2, b, "Das Erbmaterial liegt im …", "Zellkern",
       "Er steuert alle Vorgänge in der Zelle."),
  wort(3, b, "Traubenzucker entsteht im …", "Chloroplast",
       "Das Blattgrün sitzt darin."),
  wort(4, b, "Energie für Leben und Wachstum gewinnt die Zelle im …", "Mitochondrium",
       "Es gilt als Kraftwerk der Zelle."),
  wort(5, b, "Wasser, Nährstoffe und Abfallstoffe speichert die …", "Vakuole",
       "In der Pflanzenzelle ist sie gross."),
  wahl(1, b, "Nur in der Pflanzenzelle gibt es …", "Zellwand, Vakuole und Chloroplasten",
       ["Zellkern und Mitochondrien", "Zellmembran und Zellplasma",
        "Endoplasmatisches Retikulum"],
       "Drei Bestandteile sind in der Zeichnung grün bezeichnet."),
  wahl(2, b, "Der Grundbaustein jedes Lebewesens ist …", "die Zelle",
       ["das Organ", "das Gewebe", "der Zellkern"],
       "Auch der kleinste Fadenwurm besteht daraus."),
  wahl(3, b, "Zellorganellen sind …", "Bestandteile mit besonderen Aufgaben in der Zelle",
       ["winzige Lebewesen in der Zelle", "Zellen ohne Zellkern",
        "die Bausteine der Zellwand"],
       "Zellkern, Mitochondrium und Vakuole gehören dazu."),
  wahl(4, b, "Zellen sieht man …", "nur mit dem Mikroskop",
       ["mit blossem Auge", "mit der Lupe allein", "gar nicht"],
       "Sie sind sehr klein."),
 ]})

# ------------------------------------------------------- Diffusion/Osmose
b = "diffusion-osmose"
blaetter.append({
 "bild": b, "titel": "Diffusion und Osmose",
 "begriffe": ["Diffusion", "Osmose", "halbdurchlässige Membran", "Konzentration",
              "Zellplasma"],
 "items": [
  wort(1, b, "Gelöste Teilchen verteilen sich von selbst gleichmässig. Der Vorgang heisst …",
       "Diffusion", "Die Teilchen bewegen sich durch ihre Bewegungsenergie."),
  wort(2, b, "Wasser strömt durch eine halbdurchlässige Membran. Der Vorgang heisst …",
       "Osmose", "Nur das Wasser kommt durch, der Zucker nicht."),
  wort(3, b, "Wasser kommt durch, gelöste Teilchen nicht. Diese Membran heisst …",
       "halbdurchlässig", "Sie lässt nur einen Teil der Stoffe durch."),
  wort(4, b, "Liegt eine Kirsche im Wasser, strömt Wasser in die Zellen und sie …",
       "platzen", "Der Druck im Innern wird zu gross."),
  wort(5, b, "Kommt Salatsauce an die Blätter, strömt Wasser aus den Zellen und das Plasma …",
       "schrumpft", "Der Salat wird schlapp."),
  wahl(1, b, "Zucker verteilt sich ohne Umrühren im Wasser. Das ist …", "Diffusion",
       ["Osmose", "Quellung", "Verdunstung"],
       "Keine Membran ist dabei im Spiel."),
  wahl(2, b, "Eine Kirsche platzt im Wasser. Das ist …", "Osmose",
       ["Diffusion", "Keimung", "Zellatmung"],
       "Das Wasser geht durch die Zellmembran."),
  wahl(3, b, "Bei der Osmose strömt Wasser …",
       "dorthin, wo mehr gelöst ist", ["dorthin, wo weniger gelöst ist",
       "immer nach unten", "nur bei Wärme"],
       "Der Unterschied der Konzentration wird ausgeglichen."),
  wahl(4, b, "Durch die halbdurchlässige Membran kommen …", "Wasser-Teilchen",
       ["Zucker-Teilchen", "Salz-Teilchen", "alle Teilchen"],
       "Die gelösten Teilchen bleiben, wo sie sind."),
  wahl(5, b, "Wurzeln nehmen Wasser aus dem Boden auf. Dahinter steckt …", "die Osmose",
       ["die Diffusion", "die Fotosynthese", "die Zellatmung"],
       "In den Wurzelzellen ist mehr gelöst als im Boden."),
  reihe(1, b, "Bringe den Versuch mit dem Zuckerwürfel in die richtige Reihenfolge.",
        ["Zucker liegt am Boden des Glases",
         "die Teilchen verteilen sich im Wasser",
         "die Konzentration ist überall gleich"],
        "Niemand rührt um."),
  reihe(2, b, "Bringe die Osmose in der Kirsche in die richtige Reihenfolge.",
        ["innen ist mehr Zucker gelöst als aussen",
         "Wasser strömt in die Zellen",
         "die Zellen schwellen an",
         "die Haut der Kirsche reisst"],
        "Der Unterschied der Konzentration treibt das Wasser."),
 ]})

# ---------------------------------------------------------- Fotosynthese
b = "fotosynthese"
blaetter.append({
 "bild": b, "titel": "Die Fotosynthese",
 "begriffe": ["Fotosynthese", "Chloroplast", "Chlorophyll", "Traubenzucker",
              "Spaltöffnung", "Stärke"],
 "items": [
  wort(1, b, "Die Energie für die Fotosynthese kommt aus dem …", "Sonnenlicht",
       "Ohne Licht läuft die Reaktion nicht."),
  wort(2, b, "Aus der Luft nimmt die Pflanze … auf.", "Kohlenstoffdioxid",
       "Es kommt über die Spaltöffnungen ins Blatt."),
  wort(3, b, "Aus dem Boden nimmt die Pflanze … auf.", "Wasser",
       "Die Wurzeln holen es."),
  wort(4, b, "Bei der Fotosynthese entsteht neben Traubenzucker auch …", "Sauerstoff",
       "Er wird an die Luft abgegeben."),
  wort(5, b, "Die Fotosynthese läuft im Zellorganell …", "Chloroplast",
       "Es ist grün."),
  wort(6, b, "Den grünen Farbstoff im Chloroplasten nennt man …", "Chlorophyll",
       "Auf Deutsch heisst er Blattgrün."),
  wort(7, b, "Viele Traubenzucker-Teilchen werden verknüpft zu …", "Stärke",
       "So lagert die Pflanze ihren Vorrat."),
  wort(8, b, "Die Öffnungen im Blatt für den Gasaustausch heissen …", "Spaltöffnungen",
       "Sie sitzen vor allem auf der Blattunterseite."),
  wahl(1, b, "Die Fotosynthese braucht …", "Licht, Wasser und Kohlenstoffdioxid",
       ["Licht, Wasser und Sauerstoff", "Wärme, Erde und Luft",
        "Traubenzucker und Sauerstoff"],
       "Drei Dinge stehen auf der linken Seite der Reaktion."),
  wahl(2, b, "Stärke löst sich nicht in Wasser. Darum eignet sie sich als …",
       "Reservestoff", ["Baustoff der Zellwand", "Farbstoff", "Abfallstoff"],
       "Sie bleibt in der Zelle liegen."),
  wahl(3, b, "Die Fotosynthese unterscheidet Pflanzen von Tieren, weil …",
       "nur Pflanzen Traubenzucker selbst aufbauen",
       ["nur Pflanzen atmen", "nur Pflanzen Wasser brauchen",
        "nur Pflanzen Zellen haben"],
       "Tiere nehmen den Zucker mit der Nahrung auf."),
  wahl(4, b, "Für uns Menschen ist die Fotosynthese wichtig, weil dabei …",
       "Sauerstoff und Nahrung entstehen",
       ["Wärme entsteht", "Wasser entsteht", "Kohlenstoffdioxid entsteht"],
       "Beides brauchen wir zum Leben."),
  reihe(1, b, "Bringe den Weg der Stoffe in die richtige Reihenfolge.",
        ["Licht trifft auf das Blatt",
         "im Chloroplasten entsteht Traubenzucker",
         "Traubenzucker wird zu Stärke verknüpft",
         "die Stärke liegt als Vorrat bereit"],
        "Zuerst braucht es die Energie."),
 ]})

# ------------------------------------------------------- Blattquerschnitt
b = "blattquerschnitt"
blaetter.append({
 "bild": b, "titel": "Der Querschnitt eines Laubblatts",
 "begriffe": ["Kutikula", "Epidermis", "Palisadengewebe", "Schwammgewebe",
              "Blattader", "Spaltöffnung", "Schliesszelle"],
 "items": [
  wort(1, b, "Die Wachsschicht ganz oben auf dem Blatt heisst …", "Kutikula",
       "Sie schützt vor dem Austrocknen."),
  wort(2, b, "Die Zellschicht unter der Wachsschicht heisst obere …", "Epidermis",
       "Ihre Zellen sind verzahnt und schliessen dicht ab."),
  wort(3, b, "Das dicht gepackte Gewebe mit vielen Chloroplasten heisst …",
       "Palisadengewebe", "Es liegt oben, dem Licht zugewandt."),
  wort(4, b, "Das lockere Gewebe mit Hohlräumen für die Luft heisst …",
       "Schwammgewebe", "Darin bewegen sich die Gase."),
  wort(5, b, "Wasser und Stoffe leitet im Blatt die …", "Blattader",
       "Sie ist von aussen als Linie zu sehen."),
  wort(6, b, "Die Öffnung zwischen zwei Schliesszellen heisst …", "Spaltöffnung",
       "Sie lässt Gase ein und aus."),
  wort(7, b, "Geöffnet und geschlossen wird die Spaltöffnung von den …",
       "Schliesszellen", "Sie erschlaffen, wenn sie Wasser abgeben."),
  wahl(1, b, "Viele gleiche Zellen bilden zusammen ein …", "Gewebe",
       ["Organ", "Organell", "Organismus"],
       "Die nächste Stufe über der Zelle."),
  wahl(2, b, "Ein Laubblatt ist …", "ein Organ",
       ["eine Zelle", "ein Gewebe", "ein Zellorganell"],
       "Verschiedene Gewebe arbeiten darin zusammen."),
  wahl(3, b, "Bei über 30 Grad schliessen sich die Spaltöffnungen, weil …",
       "die Schliesszellen Wasser abgeben und erschlaffen",
       ["das Licht zu stark wird", "das Blatt wächst",
        "die Blattader verstopft"],
       "Die Pflanze spart so Wasser."),
  wahl(4, b, "Die meisten Chloroplasten sitzen im …", "Palisadengewebe",
       ["Schwammgewebe", "in der Kutikula", "in der Blattader"],
       "Dort trifft das Licht am stärksten auf."),
  reihe(1, b, "Ordne die Schichten des Blatts von oben nach unten.",
        ["Kutikula", "obere Epidermis", "Palisadengewebe", "Schwammgewebe",
         "untere Epidermis"],
        "Zuoberst liegt der Schutz gegen das Austrocknen."),
 ]})

# -------------------------------------------------------- Stoffkreislauf
b = "stoffkreislauf"
blaetter.append({
 "bild": b, "titel": "Fotosynthese und Zellatmung als Kreislauf",
 "begriffe": ["Zellatmung", "Mitochondrium", "Fotosynthese", "Traubenzucker",
              "Energie"],
 "items": [
  wort(1, b, "Energie gewinnt die Zelle aus Traubenzucker bei der …", "Zellatmung",
       "Sie läuft Tag und Nacht."),
  wort(2, b, "Die Zellatmung läuft im Zellorganell …", "Mitochondrium",
       "Es heisst auch Kraftwerk der Zelle."),
  wort(3, b, "Bei der Zellatmung wird … verbraucht.", "Sauerstoff",
       "Darum ist die Luft in einem geschlossenen Raum am Morgen verbraucht."),
  wort(4, b, "Bei der Zellatmung entstehen Wasser, Energie und …",
       "Kohlenstoffdioxid", "Dasselbe Gas braucht die Fotosynthese wieder."),
  wahl(1, b, "Zellatmung findet statt …", "in Pflanzenzellen und in Tierzellen",
       ["nur in Pflanzenzellen", "nur in Tierzellen", "nur im Licht"],
       "Jede Zelle braucht Energie."),
  wahl(2, b, "Fotosynthese findet statt …", "nur in den grünen Pflanzenteilen",
       ["in jeder Zelle", "nur in den Wurzeln", "nur in Tierzellen"],
       "Es braucht Chloroplasten dazu."),
  wahl(3, b, "Die beiden Vorgänge bilden einen Kreislauf, weil …",
       "die Stoffe des einen die Ausgangsstoffe des anderen sind",
       ["beide im Licht laufen", "beide Energie verbrauchen",
        "beide nur in Pflanzen laufen"],
       "Sauerstoff und Kohlenstoffdioxid wechseln die Seite."),
  wahl(4, b, "Ohne Licht «verhungert» eine Pflanze, weil …",
       "sie keinen Traubenzucker mehr aufbaut",
       ["sie kein Wasser mehr aufnimmt", "sie keine Zellwand mehr bildet",
        "sie keine Wurzeln mehr hat"],
       "Ohne Zucker fehlt der Zellatmung ihr Stoff."),
  reihe(1, b, "Bringe den Kreislauf in die richtige Reihenfolge.",
        ["Fotosynthese baut Traubenzucker auf",
         "die Pflanze lagert Stärke ein",
         "die Zellatmung baut Traubenzucker ab",
         "Kohlenstoffdioxid und Wasser stehen wieder bereit"],
        "Am Anfang steht das Licht."),
 ]})

# ------------------------------------------------- Zellen-Gewebe-Organe
b = "zellen-gewebe-organe"
blaetter.append({
 "bild": b, "titel": "Von der Zelle zum Organismus",
 "begriffe": ["Zelle", "Gewebe", "Organ", "Organismus"],
 "items": [
  wort(1, b, "Der kleinste Baustein eines Lebewesens ist die …", "Zelle",
       "Alles Weitere baut darauf auf."),
  wort(2, b, "Viele gleiche Zellen bilden ein …", "Gewebe",
       "Die Zellen darin sehen gleich aus."),
  wort(3, b, "Verschiedene Gewebe bilden zusammen ein …", "Organ",
       "Ein Laubblatt ist ein Beispiel."),
  wort(4, b, "Viele Organe zusammen bilden den ganzen …", "Organismus",
       "Eine Pflanze oder ein Tier."),
  wahl(1, b, "Ein Beispiel für ein Organ ist …", "das Laubblatt",
       ["das Palisadengewebe", "der Chloroplast", "die Zellwand"],
       "Darin arbeiten mehrere Gewebe zusammen."),
  wahl(2, b, "Das Palisadengewebe ist ein …", "Gewebe",
       ["Organ", "Zellorganell", "Organismus"],
       "Es besteht aus vielen gleichen Zellen."),
  wahl(3, b, "Die Reihenfolge von klein nach gross lautet …",
       "Zelle, Gewebe, Organ, Organismus",
       ["Zelle, Organ, Gewebe, Organismus", "Gewebe, Zelle, Organ, Organismus",
        "Organ, Gewebe, Zelle, Organismus"],
       "Der kleinste Baustein steht vorn."),
  reihe(1, b, "Ordne von klein nach gross.",
        ["Zelle", "Gewebe", "Organ", "Organismus"],
        "Der kleinste Baustein zuerst."),
 ]})

kap = {"id": "nt-kap08", "fach": "Natur und Technik", "kapitel": 8,
       "titel": "Wachstum von Pflanzen", "blaetter": blaetter}

ziel = os.path.join(os.path.dirname(__file__), '..', 'nt', 'kapitel-08.json')
with open(ziel, 'w', encoding='utf-8') as f:
    json.dump(kap, f, ensure_ascii=False, indent=1)
print('%d Blaetter, %d Aufgaben' % (len(blaetter), sum(len(b['items']) for b in blaetter)))
