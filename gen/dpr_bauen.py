# -*- coding: utf-8 -*-
"""Erzeugt die sechs Datenfelder der Deutschpruefung und setzt sie in index.html ein.

Aufruf:  python3 gen/dpr_bauen.py            (schreibt index.html)
         python3 gen/dpr_bauen.py --zeigen   (zeigt nur die Zahlen)

Die Ablenkungen der Themen 1 und 6 entstehen hier und nicht im Browser:
so steht im Spiel fuer jeden Satz dieselbe Auswahl, und der Pruefer kann
sie nachrechnen. Gezogen wird aus der Begriffsliste des Themas, ohne die
richtige Antwort und ohne die im Datensatz ausgeschlossenen Begriffe.
"""
import hashlib
import re
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER))

from dpr_daten_umstand import UMSTAND, BEGRIFFE                 # noqa: E402
from dpr_daten_ersatz import ERSATZ                             # noqa: E402
from dpr_daten_verbart import VERBART                           # noqa: E402
from dpr_daten_formen import FORMEN                             # noqa: E402
from dpr_daten_verbalteile import VERBALTEILE, KOMBINATIONEN    # noqa: E402
from dpr_daten_zeit import ZEIT, ZEITFORMEN                     # noqa: E402

APP = HIER.parent / 'index.html'

# Nachbarschaft der Zeitformen: die erste Ablenkung soll lehrreich sein.
# Auf den unteren Stufen zeigt die App nur die ersten beiden.
NACHBARN = {
    'Präsens': ['Perfekt', 'Präteritum', 'Futur I'],
    'Präteritum': ['Perfekt', 'Plusquamperfekt', 'Präsens'],
    'Perfekt': ['Präteritum', 'Plusquamperfekt', 'Präsens'],
    'Plusquamperfekt': ['Perfekt', 'Präteritum', 'Futur II'],
    'Futur I': ['Futur II', 'Präsens', 'Perfekt'],
    'Futur II': ['Futur I', 'Perfekt', 'Plusquamperfekt'],
    'Präsens (Passiv)': ['Präteritum (Passiv)', 'Perfekt (Passiv)', 'Futur I'],
    'Präteritum (Passiv)': ['Präsens (Passiv)', 'Perfekt (Passiv)', 'Plusquamperfekt (Passiv)'],
    'Perfekt (Passiv)': ['Plusquamperfekt (Passiv)', 'Präteritum (Passiv)', 'Präsens (Passiv)'],
    'Plusquamperfekt (Passiv)': ['Perfekt (Passiv)', 'Präteritum (Passiv)', 'Futur II'],
}


def streuen(satz, kandidaten, anzahl=3):
    """Waehlt fest zugeordnete Ablenkungen: gleicher Satz, gleiche Auswahl."""
    zahl = int(hashlib.sha256(satz.encode('utf-8')).hexdigest(), 16)
    rest = list(kandidaten)
    gewaehlt = []
    while rest and len(gewaehlt) < anzahl:
        zahl, i = divmod(zahl, len(rest))
        gewaehlt.append(rest.pop(i))
    return gewaehlt


def ablenkung_umstand(satz, richtig, ohne):
    pool = [b for b in BEGRIFFE if b != richtig and b not in ohne]
    return streuen(satz, pool)


def ablenkung_zeit(satz, richtig, ohne):
    nah = [z for z in NACHBARN.get(richtig, []) if z != richtig and z not in ohne]
    weit = [z for z in ZEITFORMEN if z != richtig and z not in ohne and z not in nah]
    gewaehlt = nah[:2]
    rest = nah[2:] + streuen(satz, weit)
    for z in rest:
        if len(gewaehlt) >= 3:
            break
        if z not in gewaehlt:
            gewaehlt.append(z)
    return gewaehlt[:3]


def js(s):
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'"


def liste(werte):
    return '[' + ','.join(js(w) for w in werte) + ']'


def feld_umstand():
    zeilen = []
    for satz, richtig, ohne in UMSTAND:
        zeilen.append(' [{},{},{}]'.format(js(satz), js(richtig),
                                           liste(ablenkung_umstand(satz, richtig, ohne))))
    return 'const DPRUM=[\n' + ',\n'.join(zeilen) + '];'


def feld_ersatz():
    zeilen = [' [{},{},{}]'.format(js(a), js(b), js(c)) for a, b, c in ERSATZ]
    return 'const DPRER=[\n' + ',\n'.join(zeilen) + '];'


def feld_verbart():
    zeilen = [' [{},{},{}]'.format(js(a), js(b), js(c)) for a, b, c in VERBART]
    return 'const DPRART=[\n' + ',\n'.join(zeilen) + '];'


def feld_formen():
    zeilen = [' [{},{},{}]'.format(js(a), js(b), js(c)) for a, b, c in FORMEN]
    return 'const DPRFORM=[\n' + ',\n'.join(zeilen) + '];'


def feld_verbalteile():
    zeilen = [' [{},{}]'.format(js(a), js(b)) for a, b in VERBALTEILE]
    return 'const DPRTEIL=[\n' + ',\n'.join(zeilen) + '];'


def feld_zeit():
    zeilen = []
    for satz, richtig, ohne in ZEIT:
        zeilen.append(' [{},{},{}]'.format(js(satz), js(richtig),
                                           liste(ablenkung_zeit(satz, richtig, ohne))))
    return 'const DPRZEIT=[\n' + ',\n'.join(zeilen) + '];'


FELDER = [('DPRUM', feld_umstand), ('DPRER', feld_ersatz), ('DPRART', feld_verbart),
          ('DPRFORM', feld_formen), ('DPRTEIL', feld_verbalteile), ('DPRZEIT', feld_zeit)]


def pruefen():
    fehler = []
    for name, daten, begriffe in [
            ('Umstand', [(s, r) for s, r, _ in UMSTAND], BEGRIFFE),
            ('Verbart', [(s, r) for s, _, r in VERBART], ['Hilfsverb', 'Modalverb', 'Vollverb']),
            ('Formen', [(s, r) for s, _, r in FORMEN],
             ['Personalform', 'Infinitiv', 'Partizip 1', 'Partizip 2']),
            ('Verbalteile', VERBALTEILE, KOMBINATIONEN),
            ('Zeit', [(s, r) for s, r, _ in ZEIT], ZEITFORMEN)]:
        for satz, richtig in daten:
            if richtig not in begriffe:
                fehler.append(name + ': unbekannter Begriff «' + richtig + '» bei ' + satz)
    for name, saetze in [('Umstand', [d[0] for d in UMSTAND]),
                         ('Ersatz', [d[0] for d in ERSATZ]),
                         ('Verbart', [d[0] + '|' + d[1] for d in VERBART]),
                         ('Formen', [d[0] + '|' + d[1] for d in FORMEN]),
                         ('Verbalteile', [d[0] for d in VERBALTEILE]),
                         ('Zeit', [d[0] for d in ZEIT])]:
        doppelt = {s for s in saetze if saetze.count(s) > 1}
        for s in sorted(doppelt):
            fehler.append(name + ': doppelter Eintrag ' + s)
    for satz, richtig, falsch in ERSATZ:
        if richtig == falsch:
            fehler.append('Ersatz: richtig und falsch gleich bei ' + satz)
    for satz, richtig, ohne in UMSTAND:
        if richtig in ablenkung_umstand(satz, richtig, ohne):
            fehler.append('Umstand: Ablenkung gleich der Antwort bei ' + satz)
    for satz, richtig, ohne in ZEIT:
        a = ablenkung_zeit(satz, richtig, ohne)
        if richtig in a or len(set(a)) != 3:
            fehler.append('Zeit: Ablenkungen untauglich bei ' + satz)
    for satz, wort, _ in VERBART + FORMEN:
        if wort not in satz:
            fehler.append('Zielwort «' + wort + '» steht nicht im Satz ' + satz)
    return fehler


def main():
    fehler = pruefen()
    for f in fehler:
        print('FEHLER ' + f)
    if fehler:
        sys.exit(1)
    zahlen = [('Umstand', len(UMSTAND)), ('Ersatzinfinitiv', len(ERSATZ)),
              ('Verbart', len(VERBART)), ('Formen', len(FORMEN)),
              ('verbale Teile', len(VERBALTEILE)), ('Zeitform', len(ZEIT))]
    for name, n in zahlen:
        print('{:<16}{:>5}'.format(name, n))
    print('{:<16}{:>5}'.format('zusammen', sum(n for _, n in zahlen)))
    if '--zeigen' in sys.argv:
        return
    text = APP.read_text(encoding='utf-8')
    for name, bauen in FELDER:
        muster = re.compile(r'const ' + name + r'=\[.*?\]\];', re.S)
        if not muster.search(text):
            print('FEHLER Feld ' + name + ' nicht gefunden')
            sys.exit(1)
        text = muster.sub(lambda m: bauen(), text, count=1)
    APP.write_text(text, encoding='utf-8')
    print('index.html geschrieben')


if __name__ == '__main__':
    main()
