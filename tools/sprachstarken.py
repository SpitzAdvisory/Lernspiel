#!/usr/bin/env python3
"""Aus der Erfassung von «Die Sprachstarken 7» einen Datensatz bauen.

   Die Erfassung liegt als ein zusammengefuegter Text vor: je Uebung ein
   Block, darin Aufgaben mit Anweisung, Satz und Loesungszeile, dazu eine
   Datei mit den 32 Merkkaesten aus dem gelben «i».

   Der Wortlaut des Verlags verlaesst das Repository nur verschluesselt.
   Diese Datei erzeugt den Klartext; `sichern()` verschluesselt ihn.
"""
import re, io, json, sys, os, base64, unicodedata, difflib

TRENNER = '<<<DATEI '

def lies(pfad):
    t = io.open(pfad, encoding='utf-8').read()
    return [b for b in t.split(TRENNER)[1:]]

def jahr_von(titel):
    m = re.search(r'Die Sprachstarken\s*(\d)', titel)
    if m:
        return int(m.group(1))
    # Open World 1 ist das erste Englischjahr der Oberstufe, also Jahr 7.
    m = re.search(r'Open World\s*(\d)', titel)
    if m:
        return 6 + int(m.group(1))
    return 7


def werk_von(titel):
    return 'ow' if 'Open World' in titel else 'ds'


def kopf(block):
    """Dateiname, Bereich und Titel aus den ersten Zeilen."""
    z = block.split('\n')
    datei = z[0].replace('>>>', '').strip()
    titel = z[1].strip() if len(z) > 1 else ''
    # Band 6 nennt das Lehrmittel zweimal: «Die Sprachstarken 6 ›
    # Die Sprachstarken 6 › Verben › …». Beide Nennungen fallen weg.
    t = titel
    while True:
        neu_t = re.sub(r'^(?:Die Sprachstarken|Open World)\s*\d*'
                       r'(?::\s*Coursebook)?\s*›?\s*', '', t)
        if neu_t == t:
            break
        t = neu_t
    t = t.strip().lstrip('›').strip()
    if '›' in t:
        bereich, name = [x.strip() for x in t.split('›', 1)]
    else:
        bereich, name = t, t
    return datei, bereich, name, jahr_von(titel), titel

# ---------- Merkkaesten ----------

def trenne_zusammengezogenes(s):
    """Die Erfassung zieht Ueberschrift und Folgesatz zusammen:
       «Doppelkonsonanten-RegelHört man …», «Beispiel:Trepe oder Treppe?».
       Getrennt wird nur dort, wo ein Kleinbuchstabe oder ein Satzzeichen
       unmittelbar an einen Grossbuchstaben stoesst; der Wortlaut bleibt."""
    s = re.sub(r'([a-zäöüß])([A-ZÄÖÜ][a-zäöüß])', r'\1 \2', s)
    s = re.sub(r'([:?!.])([A-ZÄÖÜ])', r'\1 \2', s)
    return re.sub(r'[ \t]{2,}', ' ', s)

def merkkaesten(block):
    z = block.split('\n')[2:]
    while z and not z[0].strip():
        z.pop(0)
    # Die Zaehlzeile «32 Merkkästen aus dem gelben «i» der Übungen» gehoert
    # zum Kopf, nicht zum ersten Kasten.
    if z and 'Merkkästen aus' in z[0]:
        z.pop(0)
    while z and not z[0].strip():
        z.pop(0)
    roh = '\n'.join(z)
    teile = [p.strip() for p in roh.split('\n----\n')]
    aus = []
    for p in teile:
        if not p.strip():
            continue
        zeilen = [x for x in p.split('\n')]
        bereich = zeilen[0].strip()
        text = '\n'.join(zeilen[1:]).strip()
        text = '\n'.join(trenne_zusammengezogenes(x) for x in text.split('\n'))
        text = re.sub(r'\n{3,}', '\n\n', text).strip()
        if bereich and text:
            aus.append({'bereich': bereich, 'text': text})
    return aus

# ---------- Aufgaben ----------

AUFGABE = re.compile(r'^Aufgabe (\d+)\s*$', re.M)

def aufgaben(block):
    """Je Aufgabe: Anweisung, Koerper und Loesungszeile."""
    pos = [(m.start(), int(m.group(1))) for m in AUFGABE.finditer(block)]
    aus = []
    for i, (p, nr) in enumerate(pos):
        ende = pos[i + 1][0] if i + 1 < len(pos) else len(block)
        roh = block[p:ende].split('\n', 1)[1] if '\n' in block[p:ende] else ''
        ml = re.search(r'^Lösung:(.*)$', roh, re.M)
        if not ml:
            continue
        loes = ml.group(1).strip()
        koerper = roh[:ml.start()].rstrip('\n')
        aus.append({'nr': nr, 'koerper': koerper, 'loes': loes})
    return aus

def anweisung_und_rest(koerper):
    """Die Anweisung steht zuoberst und endet mit einem Satzzeichen; der
       Rest ist der Aufgabentext. Umbrueche in der Anweisung werden
       zusammengezogen."""
    z = [x for x in koerper.split('\n')]
    anw, rest, in_anw = [], [], True
    for x in z:
        if in_anw:
            anw.append(x.strip())
            if x.rstrip().endswith(('.', ':', '?', '!')):
                in_anw = False
        else:
            rest.append(x)
    return ' '.join(w for w in anw if w).strip(), '\n'.join(rest).strip()

def form_von(loes):
    if re.match(r'^\[\d+\]', loes):
        return 'luecke'
    if loes.startswith('richtig:'):
        return 'auswahl'
    if re.match(r'^[A-Za-zÄÖÜ][\wÄÖÜäöüß ()]* \d+:', loes):
        return 'markierung'
    # «Korrigiert: <ganzer Satz>» ist keine Liste, sondern ein Freitext.
    if re.match(r'^(Korrigiert|Korrektur|Richtig)\s*:', loes):
        return 'frei'
    if ';' in loes or re.match(r'^[A-Za-zÄÖÜ][^:]*:', loes):
        return 'liste'
    return 'frei'

def parse(pfad):
    merk, ueb = [], []
    for b in lies(pfad):
        datei, bereich, name, jahr, titel = kopf(b)
        if 'Merkkästen' in bereich or 'Merkkästen' in name:
            merk = merkkaesten(b)
            continue
        liste = []
        for a in aufgaben(b):
            anw, rest = anweisung_und_rest(a['koerper'])
            liste.append({'nr': a['nr'], 'anw': anw, 'text': rest,
                          'form': form_von(a['loes']), 'loes': a['loes']})
        if liste:
            ueb.append({'datei': datei, 'bereich': bereich, 'titel': name,
                        'jahr': jahr, 'werk': werk_von(titel),
                        'aufgaben': liste})
    return {'merk': merk, 'uebungen': ueb}

if __name__ == '__main__':
    d = parse(sys.argv[1] if len(sys.argv) > 1 else 'ds7_roh.txt')
    import collections
    f = collections.Counter(a['form'] for u in d['uebungen'] for a in u['aufgaben'])
    print('Merkkaesten:', len(d['merk']), '| Uebungen:', len(d['uebungen']),
          '| Aufgaben:', sum(len(u['aufgaben']) for u in d['uebungen']))
    print('Formen:', dict(f))
    print('Bereiche mit Merkkasten:', [m['bereich'] for m in d['merk']])

# ---------- Aufgaben in Spielaufgaben umsetzen ----------

GAP_OPT = re.compile(r'\[(\d+):\s*([^\]]*)\]')
GAP_LEER = re.compile(r'\s*\[(\d+)\]\s*')

def loesungsteile(loes):
    """«[1] i; [2] ie» -> {1:['i'], 2:['ie']}; Mehrfachnennung sammelt."""
    d = {}
    for m in re.finditer(r'\[(\d+)\]\s*([^;]*)', loes):
        n = int(m.group(1))
        w = m.group(2).strip()
        d.setdefault(n, []).append(w)
    return d

def zeilenteile(loes):
    """«Zeile 1: X; Zeile 2: Y» -> {1:['X'], 2:['Y']}."""
    d = {}
    for m in re.finditer(r'Zeile\s*(\d+)\s*:\s*([^;]*)', loes):
        d.setdefault(int(m.group(1)), []).append(m.group(2).strip())
    return d

def gruppenteile(loes):
    """«A: x, y; B: z» -> [(A,[x,y]), (B,[z])]."""
    aus = []
    for teil in loes.split(';'):
        if ':' not in teil:
            continue
        k, v = teil.split(':', 1)
        w = [x.strip() for x in v.split(',') if x.strip()]
        if k.strip() and w:
            aus.append((k.strip(), w))
    return aus

def kategorieteile(loes):
    """«Verb 1: liebt; Verb 2: verträgt» -> [('Verb 1',['liebt']), …]."""
    aus = []
    for teil in loes.split(';'):
        m = re.match(r'\s*([A-Za-zÄÖÜ][\wÄÖÜäöüß ()]*\d)\s*:\s*(.+)$', teil)
        if m:
            aus.append((m.group(1).strip(),
                        [x.strip() for x in m.group(2).split(',') if x.strip()]))
    return aus

FARBE = re.compile(r'##[0-9a-fA-F]{6}##')

def satz_sauber(s):
    s = FARBE.sub('', s)
    return re.sub(r'[ \t]{2,}', ' ', s).strip()

def fuelle(text, loes, offen=None):
    """Alle Luecken durch ihre Loesung ersetzen, ausser der einen offenen.

       Die Erfassung setzt um jede Luecke Leerzeichen, auch mitten im Wort:
       «weissen W [1] nterpelz» und «the [1] (big)» sehen gleich aus. Ohne
       Leerzeichen eingesetzt entsteht einmal «Winterpelz» und einmal
       «thebigger(big)». Entschieden wird darum am Ergebnis: ergibt das
       Zusammenschreiben ein Wort, das im Lehrmittel vorkommt, wird
       zusammengeschrieben, sonst bleibt das Leerzeichen stehen."""
    lex = wortschatz()

    def wert(n):
        return '___' if n == offen else loes.get(n, [''])[0]

    def ersetze(m, voll):
        n = int(m.group(1))
        w = wert(n)
        links, rechts = voll[:m.start()], voll[m.end():]
        lw = re.search(r'([A-Za-zÄÖÜäöüß]+)\s*$', links)
        rw = re.match(r'\s*([A-Za-zÄÖÜäöüß]+)', rechts)
        kleb = ''
        if w and ' ' not in w and lw and rw:
            ganz = (lw.group(1) + w + rw.group(1)).lower()
            if w == '___':
                ganz = (lw.group(1) + rw.group(1)).lower()
            if ganz in lex:
                kleb = w
        if kleb:
            return ('\x00', kleb)
        return (' ', w)

    def lauf(muster, s):
        out, pos = [], 0
        for m in muster.finditer(s):
            art, w = ersetze(m, s)
            vor = s[pos:m.start()]
            if art == '\x00':
                out.append(vor.rstrip())
                out.append(w)
                pos = m.end()
                # auch rechts das Leerzeichen schlucken
                while pos < len(s) and s[pos] == ' ':
                    pos += 1
            else:
                # Die Erfassung laesst das Leerzeichen manchmal auch vor der
                # Luecke weg («ihr[2: ganzes»). Ohne Trennung klebte die
                # Loesung am Wort davor.
                if vor and not vor.endswith((' ', '\n', '(', '«', '‹', '"')):
                    vor = vor + ' '
                out.append(vor)
                out.append(w)
                pos = m.end()
        out.append(s[pos:])
        return ''.join(out)

    s = lauf(GAP_OPT, text)
    s = lauf(re.compile(r'\[(\d+)\]'), s)
    return satz_sauber(s)

def optionen_der_luecke(text, n):
    for m in GAP_OPT.finditer(text):
        if int(m.group(1)) == n:
            return [x.strip() for x in m.group(2).split('/') if x.strip()]
    return []

ZEILE_OPT = re.compile(r'\(\s*\)\s*')

def zeilen_mit_optionen(text):
    """Zeilen der Form «Kopf ( ) A ( ) B ( ) C» zerlegen."""
    aus = []
    for roh in text.split('\n'):
        z = roh.strip()
        if '( )' not in z:
            continue
        teile = ZEILE_OPT.split(z)
        kopf = teile[0].strip()
        opts = [x.strip() for x in teile[1:] if x.strip()]
        if opts:
            aus.append((kopf, opts))
    return aus

def woerter(s):
    return re.findall(r"[^\s]+", s)

def unterschiede(alt, neu):
    """Wortpaare, die sich unterscheiden - fuer die Korrekturaufgaben."""
    a, b = woerter(alt), woerter(neu)
    if len(a) != len(b):
        return []
    return [(x, y) for x, y in zip(a, b) if x != y]

ZAHLWORT = {1: 'erste', 2: 'zweite', 3: 'dritte', 4: 'vierte', 5: 'fünfte'}

def wort_um_luecke(text, n):
    """Das Wort vor der Luecke benennt die Stelle: «nach ‹Milch›»."""
    m = re.search(r'(\S+)\s*\[' + str(n) + r'\]', text)
    if not m:
        return ''
    w = re.sub(r'[«»‹›"„“]', '', m.group(1)).strip()
    return 'nach «' + w + '»' if w else ''

def fuelle_komma(text, teile):
    """Die Kommaluecken schliessen: «#44#» wird zum Komma, leer verschwindet."""
    def ers(m):
        n = int(m.group(1))
        return ',' if teile.get(n, [''])[0] == '#44#' else ''
    s = re.sub(r'\s*\[(\d+)\]\s*', lambda m: ers(m) + ' ', text)
    s = re.sub(r'\s+([,.!?])', r'\1', s)
    return satz_sauber(s)

def gleicher_satz(a, b):
    """Zwei Zeilen sind dieselbe Aussage, wenn sie sich die Mehrzahl ihrer
       Woerter teilen. Die Luecken und Schraegstriche zaehlen nicht mit."""
    rein = lambda s: {w.lower() for w in re.findall(r'[A-Za-zÄÖÜäöüß]{3,}',
                                                    re.sub(r'\[[^\]]*\]', ' ', s))}
    x, y = rein(a), rein(b)
    if not x or not y:
        return False
    return len(x & y) >= 0.6 * min(len(x), len(y))

def zeile_der_luecke(text, n):
    """Nur die Zeile mit der gesuchten Luecke; ein Aufgabentext traegt oft
       mehrere Saetze, und der ganze Block als Frage waere unlesbar. Eine
       sehr kurze Zeile wie «Fall: [2]» bekommt die Zeile davor als Kontext,
       sonst steht die Frage ohne ihren Satz da."""
    z = [x for x in text.split('\n')]
    for i, x in enumerate(z):
        if re.search(r'\[' + str(n) + r'(?::|\])', x):
            # Eine sehr kurze Zeile und eine Zeile, die mit einer Luecke
            # beginnt (das Geruest der Ersatzprobe), brauchen den Satz davor.
            mehrfach = len(re.findall(r'\[\d+[:\]]', x)) >= 2
            if len(x.strip()) < 30 or re.match(r'^\s*\[\d+[:\]]', x) or mehrfach:
                # Eine Vorzeile mit eigener Luecke gehoert zu einer Liste und
                # ist kein Kontext; angehaengt klebte sie am naechsten Wort.
                # Gesucht ist die naechste Zeile davor ohne Luecke - bei
                # «das/dass» steht dort der Satz, um den es geht.
                vor = [y for y in z[:i]
                       if y.strip() and not re.search(r'\[\d+[:\]]', y)]
                # Manche Uebungen zeigen den Satz zweimal: einmal mit
                # «Wort/Falschwort» und einmal mit den Luecken. Die erste
                # Fassung als Kontext wuerde die Loesung verraten.
                if vor and not gleicher_satz(vor[-1], x):
                    return vor[-1].strip() + '\n' + x.strip()
            return x
    return text

def kern(w):
    """Satzzeichen am Rand gehoeren nicht zum Wort."""
    return w.strip('.,;:!?«»„“”\'"()')

def lesbar(s):
    """Die Erfassung zieht Woerter zusammen, wo im Original eine Tabelle
       oder ein Zeilenumbruch stand. Getrennt wird nur an der Grenze von
       Klein- zu Grossbuchstabe; alles andere bleibt, wie es steht."""
    return re.sub(r'([a-zäöüß,.;:!?])([A-ZÄÖÜ])', r'\1 \2', s)

def brauchbar(s):
    """Zerfallene Tabellen erkennt man an zusammengezogenen Woertern: ein
       sehr langes Wort, oder ein Kleinbuchstabe direkt vor einem neuen Wort
       mitten im Wort. Solche Aufgaben werden zurueckgestellt statt geraten."""
    flach = s.replace('\n', ' ')
    if any(len(w) > 20 for w in flach.split(' ')):
        return False
    # «wirlachenlachten», «Bekleidungkleid»: mehr als zwei Wortfugen ohne
    # Leerzeichen in einem Wort.
    for w in flach.split(' '):
        if len(w) > 12 and len(re.findall(r'[a-zäöüß][A-ZÄÖÜ]', w)) >= 1:
            return False
    return True

def abweichungen(alt, neu):
    """Wortpaare, die sich unterscheiden, auch bei ungleicher Wortzahl:
       «konzert kritik» wird zu «Konzertkritik». Zurueck kommen die Paare
       und ein Mass dafuer, wie aehnlich sich die beiden Saetze sind."""
    a, b = woerter(alt), woerter(neu)
    if not a or not b:
        return [], 0.0
    sm = difflib.SequenceMatcher(None, [x.lower() for x in a],
                                 [y.lower() for y in b])
    paare = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            continue
        links, rechts = ' '.join(a[i1:i2]), ' '.join(b[j1:j2])
        if links and rechts:
            paare.append((links, rechts))
    return paare, sm.ratio()

def kopf_erweitern(text, kopf):
    """Den Satzanfang aus der Zeile davor holen, wenn der Zeilenkopf nur ein
       Rest ist («aufgeräumt.» statt «Wir hatten aufgeräumt.»)."""
    z = [x for x in text.split('\n')]
    for i, x in enumerate(z):
        if kopf and kopf in x and '( )' in x:
            vor = [y.strip() for y in z[:i] if y.strip() and '( )' not in y]
            if vor:
                return (vor[-1] + ' ' + kopf).strip()
            break
    return kopf

def ohne_marke(x):
    """Die Erfassung haengt an die letzte Schreibweise eine interne Marke
       «::InfoElement3». Sie gehoert nicht zur Antwort."""
    return re.sub(r'::\s*InfoElement\d*\s*$', '', str(x)).strip()

ZEITEN = ('Präsens', 'Präteritum', 'Perfekt', 'Plusquamperfekt', 'Futur')
PERSONEN = ('ich', 'du', 'er/sie/es', 'wir', 'ihr', 'sie')

def verb_aus(anw):
    m = re.search(r'[«"\u2039]([a-zäöüß]+(?:en|ern|eln))[»"\u203a]', anw)
    if m:
        return m.group(1)
    m = re.search(r'des Verbs\s+([a-zäöüß]+(?:en|ern|eln))', anw)
    return m.group(1) if m else ''

def konjugationstabelle(text):
    """Eine Konjugationstabelle erkennen und jede Luecke ihrer Person und
       ihrer Zeitform zuordnen. Die Kopfzeile nennt die Zeiten, jede
       weitere Zeile beginnt mit einem Personalpronomen."""
    z = [x.strip() for x in text.split('\n') if x.strip()]
    if not z:
        return None
    zeiten = [w for w in ZEITEN if w in z[0]]
    if len(zeiten) < 2 or re.search(r'\[\d+', z[0]):
        return None
    # Die Kopfzeile nennt die Zeiten in ihrer Reihenfolge.
    zeiten = sorted(zeiten, key=lambda w: z[0].index(w))
    aus = {}
    for zeile in z[1:]:
        m = re.match(r'(' + '|'.join(re.escape(p) for p in PERSONEN) + r')\b', zeile)
        if not m:
            continue
        person = m.group(1)
        nummern = [int(x) for x in re.findall(r'\[(\d+)\]', zeile)]
        if len(nummern) != len(zeiten):
            continue
        for k, nr in enumerate(nummern):
            aus[nr] = (person, zeiten[k])
    return aus or None

def bau_items(d):
    """Aus den geparsten Aufgaben die Spielaufgaben bauen.

       'w' ist eine Auswahl, 'e' eine Eingabe. Jede Aufgabe traegt ihren
       Bereich, den Uebungstitel und die Anweisung des Verlags mit."""
    items, weg = [], []

    def dazu(u, k, p, a, o=None, akz=None, h=None):
        # «ich ___» allein ist nicht beantwortbar: das Verb steht in der
        # Anweisung. Eine kurze Tippaufgabe bekommt sie darum vorangestellt.
        erste = str(p).split('\n')[0]
        if k == 'e' and h and len(erste) < 28 and h not in str(p):
            p = h.strip() + '\n' + str(p)
        it = {'w': u.get('werk', 'ds'), 'j': u.get('jahr', 7),
              'b': u['bereich'], 't': u['titel'], 'k': k, 'p': p, 'a': a}
        if o:
            it['o'] = o
        if akz:
            it['z'] = akz
        if h:
            it['h'] = h
        items.append(it)

    for u in d['uebungen']:
        # Welche Antworten kommen in dieser Uebung vor? Ist die Menge klein
        # und kurz, wird aus der Eingabe eine Auswahl.
        alle = []
        for a in u['aufgaben']:
            if a['form'] == 'luecke' and not GAP_OPT.search(a['text']):
                for w in loesungsteile(a['loes']).values():
                    alle.append(w[0])
        knapp = sorted({x for x in alle if x})
        auswahlbar = 1 < len(knapp) <= 5 and all(len(x) <= 4 for x in knapp)

        for a in u['aufgaben']:
            f, loes, text, anw = a['form'], a['loes'], a['text'], a['anw']

            if f == 'luecke':
                teile = loesungsteile(loes)
                tab = konjugationstabelle(text)
                if tab and len(tab) >= len(teile):
                    verb = verb_aus(anw)
                    for n, w in sorted(teile.items()):
                        if n not in tab or not w[0]:
                            continue
                        person, zeit = tab[n]
                        frage = ('Bilde die Personalform'
                                 + (' von «' + verb + '»' if verb else '')
                                 + ': ' + person + ', ' + zeit + '.')
                        dazu(u, 'e', frage, w[0], None, w, anw)
                    continue
                mitopt = bool(GAP_OPT.search(text))
                # Kommaaufgaben: die Loesung kennt nur «#44#» und leer. Eine
                # Frage je Luecke waere stumpf, weil fast jede leer bleibt.
                # Gefragt wird darum nach der Stelle des Kommas.
                werte = {w[0] for w in teile.values()}
                if werte <= {'', '#44#'} and '#44#' in werte:
                    stellen = [n for n, w in sorted(teile.items()) if w[0] == '#44#']
                    woert = {n: wort_um_luecke(text, n) for n in sorted(teile)}
                    for i, n in enumerate(stellen, start=1):
                        vorher = {k: (['#44#'] if k in stellen[:i-1] else [''])
                                  for k in teile}
                        satz = lesbar(fuelle_komma(zeile_der_luecke(text, n), vorher))
                        falsch = [woert[k] for k in sorted(teile)
                                  if k not in stellen and woert[k]][:3]
                        if len(falsch) < 2 or not woert[n]:
                            weg.append((u['titel'], n, 'Kommastelle unklar'))
                            continue
                        frage = satz + '\n' + (
                            'Wo steht das Komma?' if len(stellen) == 1
                            else 'Wo steht das ' + ZAHLWORT[i] + ' Komma?')
                        dazu(u, 'w', frage, woert[n], falsch, None, anw)
                    continue
                for n, w in sorted(teile.items()):
                    richtig = ohne_marke(w[0])
                    if not richtig and not GAP_OPT.search(text):
                        weg.append((u['titel'], n, 'leere Lücke'))
                        continue
                    satz = lesbar(fuelle(zeile_der_luecke(text, n), teile, offen=n))
                    if '___' not in satz:
                        weg.append((u['titel'], n, 'Lücke nicht gefunden'))
                        continue
                    if not brauchbar(satz):
                        weg.append((u['titel'], n, 'Text aus Tabelle zerfallen'))
                        continue
                    # Die Entscheidung faellt je Luecke: in einem Text koennen
                    # Lueckentypen gemischt sein.
                    opts = [ohne_marke(x) for x in optionen_der_luecke(text, n)]
                    if opts:
                        # Open World schreibt in die Klammer nicht Alternativen,
                        # sondern die zugelassenen Schreibweisen einer einzigen
                        # Antwort; die Loesungszeile bleibt dann «?». Daraus
                        # wird eine Tippaufgabe mit allen Schreibweisen.
                        if richtig in ('?', '') and len(opts) > 1:
                            dazu(u, 'e', satz, opts[-1], None, opts, anw)
                            continue
                        if len(opts) > 1 and richtig in opts:
                            dazu(u, 'w', satz, richtig,
                                 [x for x in opts if x != richtig], None, anw)
                        else:
                            weg.append((u['titel'], n, 'Optionen passen nicht'))
                    elif auswahlbar and richtig in knapp:
                        dazu(u, 'w', satz, richtig,
                             [x for x in knapp if x != richtig][:3], None, anw)
                    else:
                        akz = [x for x in w[0].split(',')] + w[1:]
                        dazu(u, 'e', satz, akz[0], None, akz, anw)

            elif f == 'markierung':
                zt = zeilenteile(loes)
                if zt:
                    zeilen = zeilen_mit_optionen(text)
                    for i, (kopf, opts) in enumerate(zeilen, start=1):
                        # Ein sehr kurzer Zeilenkopf ist ein Zeilenumbruch
                        # mitten im Satz; der Anfang steht in der Zeile davor.
                        if len(kopf.strip()) < 15:
                            kopf = kopf_erweitern(text, kopf)
                        w = zt.get(i)
                        if not w:
                            continue
                        richtig = w[0]
                        if richtig not in opts:
                            weg.append((u['titel'], i, 'Lösung nicht unter den Optionen'))
                            continue
                        dazu(u, 'w', lesbar(satz_sauber(kopf)), richtig,
                             [x for x in opts if x not in w], w[1:] or None, anw)
                else:
                    kt = kategorieteile(loes)
                    satz = satz_sauber(text.split('\n')[-1])
                    for name, w in kt:
                        if len(w) == 1 and ' ' not in w[0]:
                            dazu(u, 'e', satz + '\n' + name + '?', w[0], None, None, anw)
                        else:
                            # Mehrere Woerter je Kategorie: gefragt wird nach
                            # einem Wort, die Gegenstuecke liefert die andere
                            # Kategorie. Eine Mehrfachauswahl kennt das Spiel
                            # nicht, eine saubere Einzelfrage schon.
                            andere = [x for nm, ws in kt if nm != name for x in ws]
                            if len(andere) < 2 or not w:
                                weg.append((u['titel'], name, 'Mehrwortmarkierung'))
                                continue
                            dazu(u, 'w', satz + '\nWelches Wort gehört zu «'
                                 + name + '»?', w[0], andere[:3], w[1:], anw)

            elif f == 'liste':
                gr = gruppenteile(loes)
                if not gr or 'Rohdaten' in loes:
                    weg.append((u['titel'], a['nr'], 'Rohdaten'))
                    continue
                namen = [g[0] for g in gr]
                if len(namen) < 2:
                    # Eine einzige Gruppe heisst: suche die Woerter dieser Art
                    # im Satz. Die Gegenstuecke sind die uebrigen Woerter.
                    name, treffer = gr[0]
                    satz = ' '.join(satz_sauber(z) for z in text.split('\n')
                                    if z.strip() and ':' not in z)
                    rest = [kern(w) for w in woerter(satz)
                            if kern(w) and kern(w) not in treffer and len(kern(w)) > 1]
                    if len(rest) < 3 or not treffer:
                        weg.append((u['titel'], a['nr'], 'nur eine Gruppe'))
                        continue
                    for w in treffer[:6]:
                        dazu(u, 'w', satz + '\nWelches Wort ist ein «'
                             + name + '»?', w, rest[:3], None, anw)
                    continue
                # Traegt die Erfassung zweimal dieselbe Beschriftung, ist die
                # Zuordnung verloren: «SUMME» stuende dann unter «männlich».
                if len(set(namen)) < len(namen):
                    weg.append((u['titel'], a['nr'], 'Gruppenbeschriftung verloren'))
                    continue
                for name, wlist in gr:
                    for w in wlist:
                        dazu(u, 'w', w, name,
                             [x for x in namen if x != name], None, anw)

            elif f == 'auswahl':
                richtige = [x.strip() for x in re.findall(r'richtig:\s*([^;]*)', loes)]
                richtige = [x for x in richtige if x]
                zeilen = [z.strip() for z in text.split('\n')]
                opts = []
                for z in zeilen:
                    for t in ZEILE_OPT.split(z)[1:]:
                        if t.strip():
                            opts.append(t.strip())
                kopf = ' '.join(z for z in zeilen if '( )' not in z).strip()
                falsch = [o for o in opts if not any(o.startswith(r[:40]) for r in richtige)]
                if not richtige or len(falsch) < 2:
                    weg.append((u['titel'], a['nr'], 'Auswahl unklar'))
                    continue
                dazu(u, 'w', satz_sauber(kopf or anw), richtige[0], falsch[:3], None, anw)

            elif f == 'frei':
                m = re.match(r'^(?:Korrigiert|Korrektur|Richtig)\s*:\s*(.+)$', loes, re.S)
                if not m:
                    weg.append((u['titel'], a['nr'], 'keine Korrektur'))
                    continue
                neu = satz_sauber(m.group(1))
                kandidaten = [satz_sauber(z) for z in text.split('\n') if z.strip()]
                alt, paare, guete = None, None, None
                for z in kandidaten:
                    pz, g = abweichungen(z, neu)
                    # Der Ausgangssatz gleicht der Korrektur bis auf wenige
                    # Stellen. Eine Tippzeile gleicht ihr nirgends und darf
                    # nicht gewaehlt werden.
                    if pz and g >= 0.6 and (guete is None or g > guete):
                        alt, paare, guete = z, pz, g
                if not paare:
                    weg.append((u['titel'], a['nr'], 'Ausgangssatz nicht gefunden'))
                    continue
                for falschw, richtigw in paare:
                    f_k, r_k = kern(falschw), kern(richtigw)
                    if not f_k or not r_k or f_k == r_k:
                        continue
                    dazu(u, 'e', alt + '\nSchreib «' + f_k + '» richtig.',
                         r_k, None, None, anw)

    return items, weg


def schreibe(rohdateien=('ds6_roh.txt', 'ds7_roh.txt', 'ds8_roh.txt',
                         'ds9_roh.txt', 'ow1_roh.txt', 'ow2_roh.txt',
                         'ow3_roh.txt'),
             ziel='sprachstarken.json'):
    merk, items, weg = [], [], []
    for pfad in rohdateien:
        if not os.path.exists(pfad):
            continue
        jahr = int(re.search(r'(?:ds|ow)(\d)', pfad).group(1))
        if 'ow' in os.path.basename(pfad):
            jahr += 6
        d = parse(pfad)
        werk = 'ow' if 'ow' in os.path.basename(pfad) else 'ds'
        if werk == 'ds' and jahr == 6:
            # Band 6 liefert seine Kaesten ohne Bereichsueberschrift.
            eigene, _ = ds6_merkkaesten(pfad)
            for e in eigene:
                e['w'] = 'ds'
            merk.extend(eigene)
        else:
            for m in d['merk']:
                merk.append({'w': werk, 'j': jahr, 'bereich': m['bereich'],
                             'text': m['text']})
        it, w = bau_items(d)
        items.extend(it)
        weg.extend([(jahr,) + x for x in w])
    for it in items:
        it['d'] = stufe_von(it)
    aus = {'merk': merk, 'items': items}
    io.open(ziel, 'w', encoding='utf-8').write(
        json.dumps(aus, ensure_ascii=False, separators=(',', ':')))
    return aus, weg


def sichern(quelle='sprachstarken.json', ziel='sprachstarken.enc',
            schluesseldatei='schluessel.txt'):
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    k = base64.b64decode(open(schluesseldatei).read().strip())
    if len(k) != 32:
        raise SystemExit('der Schluessel misst nicht 32 Byte')
    roh = json.dumps(json.load(open(quelle, encoding='utf-8')),
                     ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    nonce = os.urandom(12)
    open(ziel, 'wb').write(nonce + AESGCM(k).encrypt(nonce, roh, None))
    print('%d Bytes Klartext, %d Bytes Geheimtext'
          % (len(roh), os.path.getsize(ziel)))


# ---------- Band 6: Merkkaesten den Bereichen zuordnen ----------
# Die Erfassung von Band 6 reiht die Kaesten ohne Bereichsueberschrift
# aneinander. Zugeordnet wird darum ueber Stichwoerter. Das ist meine
# Zuordnung und nicht die des Verlags; die Karte sagt das auch.

DS6_STICH = {
 'Verben': ['plusquamperfekt', 'futur', 'perfekt', 'präteritum', 'präsens',
            'hilfsverb', 'partizip', 'infinitiv', 'personalform', 'zeitform',
            'konjugier'],
 'Nomen': ['nomen', 'genus', 'plural', 'singular', 'nachmorphem', 'artikel',
           'maskulin', 'feminin', 'neutrum', 'nominalisier'],
 'Adjektive': ['adjektiv', 'steigerung', 'vergleichsform', 'lurk'],
 'Wortarten': ['wortart', 'pronomen', 'partikel', 'konjunktion',
               'präposition', 'wortartprobe'],
 'Fälle': ['nominativ', 'akkusativ', 'dativ', 'genitiv', 'ersatzprobe',
           'mork', 'fall'],
 'Satzzeichen': ['komma', 'anführungszeichen', 'direkte rede',
                 'redebegleitsatz', 'doppelpunkt', 'satzzeichen', 'reihung',
                 'königspaar', 'verbgruppe', 'teilsatz', 'aufzählung'],
 'Gross- und Kleinschreibung': ['grossschreib', 'kleinschreib',
                                'grossbuchstabe', 'signalwort', 'begleiterprobe'],
 'Stammregel': ['wortstamm', 'stamm-morphem', 'wortfamilie', 'verwandte wörter',
                'stammregel'],
 'Doppelkonsonanten-Regel': ['doppelkonsonant', 'dreierbank', 'kurzer vokal',
                             'langer vokal', 'doppelvokal', 'verdoppel'],
 'ie-Regel': ['ie-regel', '‹ie›', 'langer i-laut', 'i-laut'],
 'DaZ': ['wechselpräposition', 'wohin', 'rektion'],
}


def ds6_merkkaesten(rohdatei='ds6_roh.txt'):
    """Die Kaesten aus Band 6 nach Bereichen ordnen.

       Ein Kasten zaehlt fuer den Bereich, dessen Stichwoerter er am
       haeufigsten trifft, und nur, wenn ein Bereich klar vorn liegt.
       Bleibt es offen, faellt der Kasten weg: eine falsche Theoriekarte
       waere schlimmer als keine."""
    t = io.open(rohdatei, encoding='utf-8').read()
    blocks = [b for b in t.split(TRENNER)[1:]
              if 'Merkkästen' in b.split('\n')[1]]
    if not blocks:
        return [], []
    z = blocks[0].split('\n')[3:]
    while z and (not z[0].strip() or z[0].strip().startswith('Die Sprachstarken')):
        z.pop(0)
    roh = '\n'.join(z).strip()
    teile = [p.strip() for p in roh.split('\n\n') if len(p.strip()) > 40]

    nach, offen, gesehen, zuletzt = {}, [], set(), None
    for p in teile:
        text = '\n'.join(trenne_zusammengezogenes(x) for x in p.split('\n'))
        kennung = re.sub(r'\W+', '', text.lower())[:120]
        if kennung in gesehen:
            continue
        gesehen.add(kennung)
        klein = text.lower()
        # Eine Konjugationsreihe traegt kein Stichwort, ist aber eindeutig:
        # sie zeigt die Personalformen in ihrer Reihenfolge.
        if (klein.count('ich ') and klein.count('du ')
                and klein.count('er/sie/es')):
            nach.setdefault('Verben', []).append(text)
            zuletzt = 'Verben'
            continue
        punkte = {b: sum(1 for w in ws if w in klein)
                  for b, ws in DS6_STICH.items()}
        beste = sorted(punkte.items(), key=lambda x: -x[1])
        if beste[0][1] == 0 or beste[0][1] == beste[1][1]:
            # Ein Block ohne eigenes Stichwort ist ein Beispiel oder eine
            # Fortsetzung. Im Lehrmittel steht er unter seinem Kasten, und
            # die Datei haelt diese Reihenfolge ein: er gehoert zum Bereich
            # davor. Steht er ganz am Anfang, faellt er weg.
            if zuletzt:
                nach.setdefault(zuletzt, []).append(text)
                continue
            offen.append(text[:80])
            continue
        zuletzt = beste[0][0]
        nach.setdefault(beste[0][0], []).append(text)

    hinweis = ('\n\n(Zuordnung des Merkkastens zum Bereich von mir, '
               'nicht vom Verlag. Der Text selbst ist der des Lehrmittels.)')
    aus = [{'j': 6, 'bereich': b, 'text': '\n\n'.join(v) + hinweis}
           for b, v in nach.items()]
    return aus, offen


# ---------- Zerfallene Tabellen wieder trennen ----------
# Die Erfassung verliert in Tabellen die Leerzeichen: «dulachstlachtest».
# Getrennt wird mit einem Wortschatz, den das Material selbst liefert:
# jedes Wort, das irgendwo im Lehrmittel sauber mit Leerzeichen steht.

_WORTSCHATZ = None

def wortschatz_bauen(rohdateien):
    w = {}
    for pfad in rohdateien:
        if not os.path.exists(pfad):
            continue
        t = io.open(pfad, encoding='utf-8').read()
        for stueck in re.findall(r"[A-Za-zÄÖÜäöüß'’-]+", t):
            if len(stueck) >= 2:
                w[stueck.lower()] = w.get(stueck.lower(), 0) + 1
    # Sehr seltene Formen sind oft selbst Klebewoerter und taugen nicht
    # als Bausteine.
    return {k: v for k, v in w.items() if v >= 1}

def wortschatz(rohdateien=('ds6_roh.txt', 'ds7_roh.txt', 'ds8_roh.txt',
                           'ds9_roh.txt')):
    global _WORTSCHATZ
    if _WORTSCHATZ is None:
        _WORTSCHATZ = wortschatz_bauen(rohdateien)
    return _WORTSCHATZ

def trenne_wort(w, lex=None, mindest=3):
    """Ein zusammengeklebtes Wort in bekannte Woerter zerlegen.

       Bewertet wird nach Haeufigkeit: haeufige Woerter wiegen schwerer als
       seltene. So gewinnt «du lachst lachtest» gegen das Klebewort
       «dulachst», das selbst nur einmal vorkommt. Findet sich keine
       Zerlegung aus bekannten Woertern, kommt None zurueck: lieber keine
       Aufgabe als eine falsch getrennte."""
    import math
    lex = lex if lex is not None else wortschatz()
    n = len(w)
    if n < 10:
        return None
    klein = w.lower()
    # Eine Zerlegung lohnt nur, wenn das Ganze selten und die Teile haeufig
    # sind. Ein gewoehnliches langes Wort bleibt darum stehen.
    ganz = lex.get(klein, 0)
    best = [None] * (n + 1)
    punkte = [-1e18] * (n + 1)
    best[0], punkte[0] = [], 0.0
    for i in range(1, n + 1):
        for j in range(max(0, i - 24), i - mindest + 1):
            if best[j] is None:
                continue
            teil = klein[j:i]
            f = lex.get(teil, 0)
            if not f:
                continue
            p = punkte[j] + math.log(f) + 2.0   # Zuschlag je erkanntem Wort
            if p > punkte[i]:
                punkte[i], best[i] = p, best[j] + [w[j:i]]
    if best[n] is None or len(best[n]) < 2:
        return None
    if ganz and punkte[n] <= math.log(ganz) + 2.0:
        return None
    return ' '.join(best[n])

def repariere(s, lex=None):
    """Alle ueberlangen Klebewoerter einer Zeile trennen."""
    lex = lex if lex is not None else wortschatz()
    out = []
    for w in s.split(' '):
        t = trenne_wort(w, lex)
        out.append(t if t else w)
    return ' '.join(out)


# ---------- Schwierigkeit je Aufgabe ----------
# Das Spiel kennt drei Stufen: Leicht, Mittel, Schwer. Ohne Angabe zieht der
# Generator blind aus dem ganzen Vorrat, und ein Kind auf «Leicht» bekommt
# die schwersten Aufgaben des Bandes. Gewichtet wird darum, was eine Aufgabe
# wirklich schwer macht: die Laenge des Satzes, die Zahl der Moeglichkeiten
# und die Frage, ob getippt oder gewaehlt wird.

def stufe_von(it):
    p = it.get('p', '')
    satz = p.split('\n')[0]
    lang = len(satz)
    punkte = 0
    if lang > 90:
        punkte += 1
    if lang > 160:
        punkte += 1
    if it.get('k') == 'e':
        punkte += 1                      # tippen ist schwerer als waehlen
        if len(str(it.get('a', '')).split()) > 1:
            punkte += 1
    else:
        n = len(it.get('o') or [])
        if n >= 3:
            punkte += 1
        if n <= 1:
            punkte -= 1
    if p.count('\n') >= 1:
        punkte += 1                      # Aufgabe mit Satz und Zusatzfrage
    return 1 if punkte <= 1 else (3 if punkte >= 4 else 2)
