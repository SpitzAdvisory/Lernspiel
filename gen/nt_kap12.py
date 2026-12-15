# -*- coding: utf-8 -*-
"""Baut nt/kapitel-12.json, «Gesundheit und Krankheit».

Eigene Formulierungen zur Sache, auf den vorhandenen Zeichnungen des
Kapitels aufgebaut (bilder/_index.json). Zeigeaufgaben stehen nur dort,
wo die Zeichnung einen eindeutigen Punkt hergibt (gen/nt_svg_punkte.py).
"""
import json, os

K = "k12"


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

# ---------------------------------------------------------------- Virus
b = "virus"
blaetter.append({
 "bild": b, "titel": "Bauplan und Vermehrung eines Virus",
 "begriffe": ["Virushülle", "Erbmaterial", "Fortsätze", "Wirtszelle"],
 "items": [
  wort(1, b, "Die äussere Schicht eines Virus heisst …", "Virushülle",
       "Sie umschliesst das Erbmaterial."),
  wort(2, b, "Die Zelle, in der sich ein Virus vermehrt, heisst …", "Wirtszelle",
       "Ohne sie kann sich ein Virus nicht vermehren."),
  wort(3, b, "Womit docken Viren an der Wirtszelle an?", "Fortsätze",
       "Sie passen wie ein Schlüssel ins Schloss."),
  wahl(1, b, "Ein Virus ist …", "keine Zelle",
       ["eine Zelle mit Zellkern", "eine Zelle ohne Zellkern", "ein Einzeller"],
       "Es hat weder Stoffwechsel noch eigene Bausteine."),
  wahl(2, b, "Ein Virus ist gegenüber einem Bakterium …",
       "rund hundertmal kleiner",
       ["gleich gross", "rund zehnmal grösser", "rund hundertmal grösser"],
       "Der Durchmesser liegt bei 0,02 bis 0,3 µm."),
  wahl(3, b, "Bei der Vermehrung baut die Wirtszelle …",
       "neue Viren nach dem fremden Bauplan",
       ["mehr eigene Bausteine", "Antikörper", "Zellwände"],
       "Das Virus programmiert sie um."),
  wahl(4, b, "Was geschieht am Ende mit der Wirtszelle?",
       "Sie geht zugrunde und gibt die neuen Viren frei",
       ["Sie teilt sich", "Sie wird grösser", "Sie bleibt unverändert"],
       "Die neuen Viren befallen danach weitere Zellen."),
  wahl(5, b, "Gegen Viren hilft ein Antibiotikum nicht, weil es …",
       "den Stoffwechsel von Bakterien angreift",
       ["zu schwach dosiert ist", "die Virushülle verstärkt",
        "nur im Blut wirkt"],
       "Ein Virus hat gar keinen eigenen Stoffwechsel."),
  mehr(1, b, "Welche Krankheiten werden von Viren verursacht? Wähle alle aus.",
       ["Masern", "Mumps", "Wilde Blattern", "Herpes"],
       ["Angina", "Wundstarrkrampf"],
       "Unten im Bild aufgezählt."),
  reihe(1, b, "Bringe die Vermehrung eines Virus in die richtige Reihenfolge.",
        ["das Virus dockt an der Wirtszelle an",
         "das Erbmaterial gelangt in die Zelle",
         "die Zelle baut neue Viren",
         "die Zelle geht zugrunde",
         "die neuen Viren befallen weitere Zellen"],
        "Zuerst das Andocken, zuletzt die neuen Viren."),
 ]})

# -------------------------------------------------------- Abwehrsystem
b = "abwehrsystem"
blaetter.append({
 "bild": b, "titel": "Das Abwehrsystem",
 "begriffe": ["unspezifische Abwehr", "spezifische Abwehr", "Fresszelle",
              "Helferzelle", "Plasmazelle", "Antikörper", "Gedächtniszelle"],
 "items": [
  wort(1, b, "Die angeborene, schnelle Abwehr heisst …", "unspezifische Abwehr",
       "Sie richtet sich nicht gegen einen bestimmten Erreger."),
  wort(2, b, "Die Zelle, die Erreger frisst und Bruchstücke zeigt, heisst …",
       "Fresszelle", "Sie gehört zur unspezifischen Abwehr."),
  wort(3, b, "Grosse Mengen Antikörper stellt die … her.", "Plasmazelle",
       "Sie wird von der Helferzelle geweckt."),
  wort(4, b, "Nach der Abwehr bleiben … zurück.", "Gedächtniszellen",
       "Sie erkennen denselben Erreger später sofort."),
  wahl(1, b, "Zum Schutzschild der unspezifischen Abwehr gehören …",
       "Haut und Magensäure",
       ["Antikörper und Gedächtniszellen", "Helferzellen und B-Zellen",
        "Impfstoffe"],
       "Sie halten die meisten Erreger schon vorher ab."),
  wahl(2, b, "Antikörper wirken nach dem …", "Schlüssel-Schloss-Prinzip",
       ["Zufallsprinzip", "Hebelgesetz", "Teilchenmodell"],
       "Ein Antikörper passt genau auf einen Erreger."),
  wahl(3, b, "Verklumpte Erreger …", "sind unschädlich und werden gefressen",
       ["vermehren sich schneller", "verlassen den Körper über die Haut",
        "werden zu Antikörpern"],
       "Die Fresszellen räumen sie weg."),
  wahl(4, b, "Die Helferzelle erkennt …", "die Bruchstücke an der Fresszelle",
       ["den ganzen Erreger im Blut", "die Antikörper", "die Haut"],
       "Danach weckt sie Killerzellen und B-Zellen."),
  mehr(1, b, "Welche Zellen gehören zur spezifischen Abwehr? Wähle alle aus.",
       ["Helferzelle", "Plasmazelle", "Killerzelle"],
       ["Fresszelle", "Hautzelle"],
       "Die spezifische Abwehr richtet sich gegen einen bestimmten Erreger."),
  reihe(1, b, "Bringe die Abwehr einer Infektion in die richtige Reihenfolge.",
        ["der Erreger überwindet Haut und Magensäure",
         "die Fresszelle frisst ihn und zeigt Bruchstücke",
         "die Helferzelle erkennt die Bruchstücke",
         "die Plasmazelle stellt Antikörper her",
         "die Erreger verklumpen und werden gefressen",
         "Gedächtniszellen bleiben zurück"],
        "Zuerst die angeborene, dann die gezielte Abwehr."),
 ]})

# ------------------------------------------------------------- Impfung
b = "impfung"
blaetter.append({
 "bild": b, "titel": "Die Impfung",
 "begriffe": ["Impfung", "abgeschwächte Erreger", "Gedächtniszellen",
              "Edward Jenner"],
 "items": [
  wort(1, b, "Gespritzt werden bei einer Impfung … Erreger.", "abgeschwächte",
       "Sie machen nicht krank."),
  wort(2, b, "Jahre oder ein Leben lang bleiben nach der Impfung die … im Körper.",
       "Gedächtniszellen", "Sie sind der eigentliche Schutz."),
  wort(3, b, "Den Schutz zeigte erstmals mit Kuhpocken …", "Edward Jenner",
       "Die Kuhpocken sind für den Menschen harmlos."),
  wahl(1, b, "Bei einer echten Ansteckung nach der Impfung entstehen …",
       "sofort grosse Mengen passender Antikörper",
       ["erst nach Wochen Antikörper", "gar keine Antikörper",
        "nur Fresszellen"],
       "Die Gedächtniszellen erkennen den Erreger sofort."),
  wahl(2, b, "Eine Impfung bietet …", "keinen hundertprozentigen Schutz",
       ["immer vollen Schutz", "Schutz gegen alle Krankheiten",
        "Schutz nur für einen Tag"],
       "Geimpfte erkranken seltener und meist leichter."),
  wahl(3, b, "Warum macht der Impfstoff nicht krank?",
       "Die Erreger darin sind abgeschwächt",
       ["Er enthält Antibiotika", "Er wird sofort abgebaut",
        "Er enthält Antikörper"],
       "Die Abwehr wird geweckt, ohne dass die Krankheit ausbricht."),
  wahl(4, b, "Eine Impfung wirkt vorbeugend, ein Antibiotikum …",
       "erst bei einer bestehenden bakteriellen Erkrankung",
       ["ebenfalls vorbeugend", "gegen Viren", "nur bei Kindern"],
       "Vorbeugen und Behandeln sind zweierlei."),
  reihe(1, b, "Bringe die Impfung in die richtige Reihenfolge.",
        ["abgeschwächte Erreger werden gespritzt",
         "der Körper bildet Antikörper und Gedächtniszellen",
         "die Gedächtniszellen bleiben im Körper",
         "bei der echten Ansteckung entstehen sofort Antikörper"],
        "Vier Schritte, von links nach rechts im Bild."),
 ]})

# ---------------------------------------------------------- Antibiotika
b = "antibiotika"
blaetter.append({
 "bild": b, "titel": "Antibiotika und Resistenz",
 "begriffe": ["Antibiotikum", "Hemmhof", "Resistenz"],
 "items": [
  wort(1, b, "Der Ring ohne Wachstum um das Plättchen heisst …", "Hemmhof",
       "Dort wachsen keine Bakterien."),
  wort(2, b, "Unempfindlich gegen ein Antibiotikum heisst …", "resistent",
       "Solche Stämme überleben die Behandlung."),
  wahl(1, b, "Je grösser der Hemmhof, …", "desto besser wirkt das Mittel",
       ["desto schlechter wirkt das Mittel", "desto mehr Bakterien wachsen",
        "desto älter ist die Probe"],
       "Der helle Ring zeigt die Wirkung."),
  wahl(2, b, "Antibiotika wirken gegen …", "Bakterien",
       ["Viren", "Pilze und Viren", "alle Krankheitserreger"],
       "Gegen Viren richten sie nichts aus."),
  wahl(3, b, "Eine Resistenz entsteht, weil …",
       "nur die unempfindlichen Bakterien übrig bleiben und sich vermehren",
       ["das Mittel die Bakterien stärker macht",
        "die Bakterien das Mittel fressen",
        "der Körper sich gewöhnt"],
       "Die empfindlichen werden abgetötet, die anderen nicht."),
  wahl(4, b, "Jede unnötige Anwendung eines Antibiotikums …",
       "fördert resistente Stämme",
       ["schadet nicht", "hilft gegen Erkältungen",
        "macht das Mittel stärker"],
       "Darum wird es nur bei bakteriellen Erkrankungen gegeben."),
  wahl(5, b, "Ein Kind hat eine Erkältung durch Viren. Ein Antibiotikum …",
       "hilft nicht", ["hilft sofort", "verkürzt die Krankheit",
        "ersetzt die Impfung"],
       "Viren haben keinen eigenen Stoffwechsel."),
  reihe(1, b, "Bringe die Entstehung einer Resistenz in die richtige Reihenfolge.",
        ["ein Bakterium ist durch Zufall unempfindlich",
         "das Antibiotikum tötet die empfindlichen Bakterien",
         "nur das unempfindliche Bakterium bleibt übrig",
         "es vermehrt sich zu einem resistenten Stamm"],
        "Drei Bilder im Bild, von links nach rechts."),
 ]})

# ------------------------------------------------------------ Bakterium
b = "bakterium"
blaetter.append({
 "bild": b, "titel": "Aufbau eines Bakteriums",
 "begriffe": ["Zellwand", "Zellmembran", "Ring-DNA", "Plasmid", "Ribosom",
              "Geissel"],
 "items": [
  spot(1, b, "Zeige das Plasmid.", "Plasmid", 0.572, 0.532, 0.05,
       "Der kleine Extra-Ring neben dem grossen."),
  spot(2, b, "Zeige ein Ribosom.", "Ribosom", 0.485, 0.306, 0.035,
       "Eines der vielen kleinen Kügelchen in der Zelle."),
  wort(1, b, "Das Erbgut eines Bakteriums liegt als …", "Ring",
       "Man nennt es Ring-DNA."),
  wort(2, b, "Eiweisse entstehen an den …", "Ribosomen",
       "Die vielen kleinen Kügelchen."),
  wort(3, b, "Zur Fortbewegung dient dem Bakterium die …", "Geissel",
       "Der lange Faden aussen."),
  wahl(1, b, "Ein Bakterium ist …", "eine einzige Zelle ohne Zellkern",
       ["eine Zelle mit Zellkern", "keine Zelle", "ein Zellverband"],
       "Sein Erbgut liegt frei in der Zelle."),
  wahl(2, b, "Das Plasmid ist …", "ein kleiner Extra-Ring mit Erbgut",
       ["der Zellkern", "ein Ribosom", "ein Teil der Zellwand"],
       "Es liegt neben der Ring-DNA."),
  wahl(3, b, "Aussen um die Zellmembran liegt die …", "Zellwand",
       ["Geissel", "Ring-DNA", "Hülle aus Eiweiss"],
       "Sie gibt dem Bakterium seine Form."),
  mehr(1, b, "Welche Formen von Bakterien zeigt das Bild? Wähle alle aus.",
       ["Kokken", "Stäbchen", "Schrauben"],
       ["Würfel", "Sterne"],
       "Unten im Bild, drei Formen."),
 ]})

kap = {"id": "nt-kap12", "fach": "Natur und Technik", "kapitel": 12,
       "titel": "Gesundheit und Krankheit", "blaetter": blaetter}

if __name__ == '__main__':
    ziel = os.path.join(os.path.dirname(__file__), '..', 'nt', 'kapitel-12.json')
    with open(ziel, 'w', encoding='utf-8') as f:
        json.dump(kap, f, ensure_ascii=False, indent=1)
    n = sum(len(b["items"]) for b in blaetter)
    print('%d Blaetter, %d Aufgaben' % (len(blaetter), n))
