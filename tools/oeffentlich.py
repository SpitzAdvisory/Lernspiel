# -*- coding: utf-8 -*-
"""Die oeffentliche Ausgabe der App bauen.

Der dis-donc-Wortschatz ist die Zusammenstellung des Lehrmittelverlags
Zuerich. Das Repository liegt offen auf GitHub Pages, darum traegt die
dortige Ausgabe ihn nicht. Der Meister mit dem vollstaendigen Wortschatz
liegt in der Dropbox unter «Lernspiel Source» und geht von dort in die
Spielkopie der Kinder; er wird nicht nach GitHub geschoben.

Geschnitten wird genau der Bereich zwischen den Marken VOC-ANFANG und
VOC-ENDE. Was danach noch auf DDV zeigt, ist ein Fehler und bricht den
Lauf ab, statt eine halbe Datei zu hinterlassen.

    python3 tools/oeffentlich.py <meister.html> <ausgabe.html>
"""
import re, sys

ANFANG = '/*VOC-ANFANG'
ENDE = '/*VOC-ENDE*/'

def bauen(text):
    i = text.find(ANFANG)
    if i < 0: raise SystemExit('VOC-ANFANG fehlt')
    j = text.find(ENDE, i)
    if j < 0: raise SystemExit('VOC-ENDE fehlt')
    j += len(ENDE)
    while j < len(text) and text[j] == '\n': j += 1
    rest = text[:i] + text[j:]
    if ANFANG in rest or ENDE in rest: raise SystemExit('Marken kommen mehrfach vor')
    uebrig = [m.start() for m in re.finditer(r'\bDDV\b', rest)]
    if uebrig: raise SystemExit('DDV wird nach dem Schnitt noch verwendet: %r' % uebrig[:5])
    return rest

if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    quelle, ziel = sys.argv[1], sys.argv[2]
    roh = open(quelle, encoding='utf-8').read()
    neu = bauen(roh)
    open(ziel, 'w', encoding='utf-8').write(neu)
    print('%s → %s  (%d → %d Bytes, %d entfernt)'
          % (quelle, ziel, len(roh.encode()), len(neu.encode()), len(roh.encode()) - len(neu.encode())))
