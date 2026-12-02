# -*- coding: utf-8 -*-
"""Die Aussprache-Aufgaben von dis donc! 7 bis 9 in Spielaufgaben umsetzen.

Die Erfassung haelt den Inhalt der Serien, nicht aber die angekreuzten
Kaestchen: von 224 Aufgaben tragen 26 eine Loesung. Die uebrigen leitet
dieses Werkzeug aus der Schreibweise ab, denn genau diesen Zusammenhang
uebt das Kapitel - es heisst «prononciation et orthographe». Jede Regel
steht unten als Code und ist in tests/aussprache.js geprueft. Eine
Aufgabe, welche die Regel nicht entscheidet, faellt heraus; geraten wird
nichts.

    python3 tools/aussprache.py <quellordner> prononciation.json

Der Klartext gehoert nicht ins offene Repository. Verschluesselt wird er
mit tools/wortschatz.py und demselben Schluessel wie der Wortschatz.
"""
import json, os, re, sys, glob, unicodedata

# ---------------------------------------------------------------- Laute

def woerter(s):
    """Die Woerter eines Ausdrucks, ohne Klammerzusatz und Satzzeichen."""
    s = re.sub(r'\([^)]*\)', ' ', s)          # (schlau), (Plüsch)
    s = re.sub(r'[«»"„“”]', ' ', s)
    teile = re.split(r'[\s,.;:!?/]+', s)
    return [t.strip('-\'’') for t in teile if t.strip('-\'’')]

def hat_ou(w):
    """Der Laut /u/ steht in der Schrift als ou, oû oder où."""
    return bool(re.search(r'o[uûù]', w, re.I))

def hat_u(w):
    """Der Laut /y/: ein u, das nicht zu ou, au, eu, qu oder gu gehoert."""
    t = w.lower()
    for i, c in enumerate(t):
        if c not in 'uûù': continue
        vor = t[i-1] if i else '-'   # '-' ist in keiner Menge; '' waere es in jeder
        if vor in 'oaeqg': continue
        return True
    return False

def hat_eu(w):
    return bool(re.search(r'[eœ]u', w, re.I))

NASAL = re.compile(r'(an|am|en|em|in|im|on|om|un|um|ain|ein|oin|ien)(?![aeiouéèêàâîôûy])', re.I)
def hat_nasal(w):
    t = w.lower()
    if re.search(r'(mm|nn)', t): return False      # homme, bonne: kein Nasal
    return bool(NASAL.search(t))

def hat_in(w):
    return bool(re.search(r'in(?![aeiouéèêàâîôûy])', w, re.I))
def hat_im(w):
    return bool(re.search(r'im(?![aeiouéèêàâîôûy])', w, re.I))

def hat_e_akut(w):
    return 'é' in w.lower() or bool(re.search(r'er\b|ez\b', w, re.I))
def hat_e_grave(w):
    t = w.lower()
    return ('è' in t) or ('ê' in t) or bool(re.search(r'e(ll|tt|rr|ss|ct|rn|rm)', t))

def g_weich(w):
    """g vor e, i, y klingt weich; sonst hart."""
    return bool(re.search(r'g[eiy]', w, re.I))
def g_hart(w):
    return bool(re.search(r'g(?![eiy])', w, re.I))
def c_weich(w):
    return bool(re.search(r'c[eiy]|ç', w, re.I))
def c_hart(w):
    return bool(re.search(r'c(?![eiyç])', w, re.I))

VOKAL_ANLAUT = re.compile(r'^[aeiouéèêàâîôûy]|^h', re.I)
def liaison(ausdruck):
    """Eine Liaison im Plural: ein Wort auf s, x oder z vor vokalischem Anlaut."""
    ws = woerter(ausdruck)
    for a, b in zip(ws, ws[1:]):
        if re.search(r'[sxz]$', a, re.I) and VOKAL_ANLAUT.match(b): return True
    return False

def endung_gesprochen(w):
    """Die Endung eines Verbs auf -er: gesprochen bei -ez, -ons, -ais;
    stumm bei -e, -es, -ent."""
    t = w.lower()
    if re.search(r'(ez|ons|iez|ions)$', t): return True
    if re.search(r'(e|es|ent)$', t): return False
    return None

# ------------------------------------------------------- Serien erkennen

# «choisis la case qui convient» und «choisis la bonne case» stehen beide in
# der Erfassung; die zweite Fassung fehlte zuerst und kostete 32 Aufgaben.
ECHT = re.compile(r'choisis la (bonne )?case|bonnes cases|vire-langue|mots parall'
                  r'|terminaison prononc|choisis les verbes qui ont', re.I)

def paar_der_serie(titel):
    """Welche Laute die Serie gegeneinander stellt, am Titel erkannt."""
    t = (titel or '').lower()
    if 'vire-lang' in t or 'virelang' in t: return 'virelangue'
    if '«ou»' in t and '«u»' in t and '«eu»' in t: return 'ou-u-eu'
    if '«ou»' in t and '«u»' in t: return 'ou-u'
    if '«in»' in t and '«im»' in t: return 'in-im'
    if '«g»' in t and '«c»' in t: return 'g-c'
    if 'nasales' in t: return 'nasal'
    if 'liaison' in t: return 'liaison'
    if 'verbes en -er' in t: return 'endung'
    if '«e»' in t or '«ai»' in t or '«è»' in t or '«é»' in t or '«au»' in t: return 'e-ai-e'
    if 'mêmes mots' in t or 'memes mots' in t: return 'gleiche'
    if 'grande finale' in t: return 'finale'
    return None

# Welche Klassen eine Art kennt, und wie eine Klasse bestimmt wird.
def klassen(art):
    if art == 'ou-u':    return [('ou', hat_ou), ('u', hat_u)]
    if art == 'ou-u-eu': return [('ou', hat_ou), ('u', hat_u), ('eu', hat_eu)]
    if art == 'in-im':   return [('in', hat_in), ('im', hat_im)]
    if art == 'e-ai-e':  return [('é', hat_e_akut), ('è', hat_e_grave)]
    if art == 'nasal':   return [('nasal', hat_nasal)]
    if art == 'g-c':     return [('g weich', g_weich), ('g hart', g_hart),
                                 ('c weich', c_weich), ('c hart', c_hart)]
    return []

SCHROTT = re.compile(r'^Felder\s*:|^\s*$|je prononce \[.\]\s*;', re.I)
# Die Erfassung hat die Loesung des Verlags als Pfeil behalten:
#   «• galoper  → je prononce [g]»  /  «• Elles ont faim  → mots avec liaison»
PFEIL = re.compile(r'^[•\-\s]*(.+?)\s*(?:→|->)\s*(.+?)\s*$')

def pfeil_aufgabe(text):
    """Eine Aufgabe aus der Loesung des Verlags, am Pfeil erkannt."""
    m = PFEIL.match(text.strip())
    if not m: return None
    wort, label = m.group(1).strip(' ·:'), m.group(2).strip().lower().rstrip(':')
    if not wort or len(wort) > 70: return None
    laut = re.match(r'je prononce \[(.)\]', label)
    if laut:
        name = {'g': 'g hart', 'k': 'c hart', 'ʒ': 'g weich', 's': 'c weich'}.get(laut.group(1))
        if not name: return None
        return {'t': wort, 'k': name, 'o': ['g hart', 'g weich', 'c hart', 'c weich'],
                'f': 'g-c', 'q': 'verlag'}
    for schl, ja, nein, feld in (('liaison', 'ja', 'nein', 'liaison'),
                                 ('nasale', 'ja', 'nein', 'nasal'),
                                 ('terminaison', 'gesprochen', 'stumm', 'endung')):
        if schl in label:
            if 'avec' in label: k = ja
            elif 'sans' in label: k = nein
            else: return None
            return {'t': wort, 'k': k, 'o': [ja, nein], 'f': feld, 'q': 'verlag'}
    if label in ('français', 'anglais'):
        return {'t': wort, 'k': label, 'o': ['français', 'anglais'],
                'f': 'gleiche', 'q': 'verlag',
                'spr': 'fr' if label == 'français' else 'en'}
    return None

def aufgabe_bauen(art, text):
    """Eine Aufgabe oder None, wenn die Regel nicht entscheidet."""
    text = (text or '').strip()
    if SCHROTT.search(text): return None
    mit_pfeil = pfeil_aufgabe(text)
    if mit_pfeil: return mit_pfeil
    if art in ('g-c', 'gleiche', 'finale'): return None
    ws = woerter(text)
    if not ws: return None
    # Ein einzelner Laut ueber einen ganzen Satz gefragt ist keine Uebung;
    # ou/u und é/è bleiben darum bei Woertern und kurzen Ausdruecken.
    if art in ('ou-u', 'ou-u-eu', 'e-ai-e') and len(ws) > 5: return None
    if art == 'liaison':
        return {'t': text, 'k': 'ja' if liaison(text) else 'nein',
                'o': ['ja', 'nein'], 'f': 'liaison'}
    if art == 'endung':
        # Entschieden wird am letzten Wort des Satzes: dort steht das Verb.
        # «Je cherche» traegt zwei Woerter auf -e, nur das zweite ist gemeint.
        ende = endung_gesprochen(ws[-1])
        if ende is None: return None
        return {'t': text, 'k': 'gesprochen' if ende else 'stumm',
                'o': ['gesprochen', 'stumm'], 'f': 'endung'}
    kl = klassen(art)
    if not kl: return None
    if art == 'nasal':
        return {'t': text, 'k': 'ja' if any(hat_nasal(w) for w in ws) else 'nein',
                'o': ['ja', 'nein'], 'f': 'nasal'}
    da = [name for name, pruef in kl if any(pruef(w) for w in ws)]
    if not da: return None
    if len(kl) > 2:
        if len(da) != 1: return None        # drei Kaestchen, genau eines gilt
        return {'t': text, 'k': da[0], 'o': [n for n, _ in kl], 'f': art}
    if len(da) > 2: return None
    k = da[0] if len(da) == 1 else 'beide'
    return {'t': text, 'k': k, 'o': [n for n, _ in kl] + ['beide'], 'f': art}

# ------------------------------------------------------------------ Lauf

def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    quelle, ziel = sys.argv[1], sys.argv[2]
    themen, gefallen, gesehen, zungen = [], {}, set(), []
    for f in sorted(glob.glob(os.path.join(quelle, '**', '20261202_dis-donc-*_Aussprache.json'),
                              recursive=True)):
        band = re.search(r'dis-donc-(\d)_', f).group(1)
        d = json.load(open(f, encoding='utf-8'))
        for s in d['serien']:
            art = paar_der_serie(s.get('titel'))
            if art == 'virelangue':
                for a in s['aufgaben']:
                    if ECHT.search(a['anweisung'] or '') and 3 <= len(a['text'].split()) <= 18:
                        zungen.append(a['text'].strip())
                continue
            if not art:
                gefallen[art or 'ohne Art'] = gefallen.get(art or 'ohne Art', 0) + 1
                continue
            items = []
            for a in s['aufgaben']:
                if not ECHT.search(a['anweisung'] or ''): continue
                it = aufgabe_bauen(art, a['text'])
                if it and a.get('richtig') is not None and art == 'endung':
                    # Der Verlag hat angekreuzt: seine Loesung gilt, nicht die Regel.
                    it['k'] = 'gesprochen' if a['richtig'] else 'stumm'
                    it['q'] = 'verlag'
                if it: items.append(it)
                else: gefallen['unentscheidbar'] = gefallen.get('unentscheidbar', 0) + 1
            if len(items) < 3: continue
            if len(set(i['k'] for i in items)) < 2:
                gefallen['eine Antwort'] = gefallen.get('eine Antwort', 0) + len(items)
                continue
            schluessel = tuple(i['t'] for i in items)
            if schluessel in gesehen:
                gefallen['doppelt'] = gefallen.get('doppelt', 0) + len(items)
                continue
            gesehen.add(schluessel)
            themen.append({'id': 'dd%s-laut-%s-%d' % (band, art, len(themen)),
                           'jahr': int(band), 'titel': s.get('titel'),
                           'art': art, 'items': items})
    zungen = sorted(set(zungen))
    json.dump({'themen': themen, 'virelangues': zungen},
              open(ziel, 'w', encoding='utf-8'), ensure_ascii=False)
    print('%d Themen, %d Aufgaben, %d virelangues'
          % (len(themen), sum(len(t['items']) for t in themen), len(zungen)))
    for k, v in sorted(gefallen.items()): print('  uebergangen %-16s %d' % (k, v))

if __name__ == '__main__':
    main()

# Verschluesseln: python3 -c "import tools.aussprache as a; a.sichern()"
# Der Schluessel wird aus schluessel.txt gelesen und nie ausgegeben; es ist
# derselbe wie beim Wortschatz, denn die App oeffnet beide Dateien damit.
def sichern(quelle='prononciation.json', ziel='prononciation.enc',
            schluesseldatei='schluessel.txt'):
    import base64
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    k = base64.b64decode(open(schluesseldatei).read().strip())
    if len(k) != 32: raise SystemExit('der Schluessel misst nicht 32 Byte')
    roh = json.dumps(json.load(open(quelle, encoding='utf-8')),
                     ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    nonce = os.urandom(12)
    open(ziel, 'wb').write(nonce + AESGCM(k).encrypt(nonce, roh, None))
    print('%d Bytes Klartext, %d Bytes Geheimtext' % (len(roh), os.path.getsize(ziel)))
