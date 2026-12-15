# -*- coding: utf-8 -*-
"""Baut ein Kapitel fertig: JSON, Pruefung, Geheimtext, Verzeichnis.

    python3 gen/nt_fertig.py 13

Erwartet gen/nt_kap13.py mit der Variablen kap. Prueft die Bilder und
die Antworten, verschluesselt und traegt das Kapitel in nt/kapitel.json
ein.
"""
import importlib, json, os, sys

HIER = os.path.dirname(os.path.abspath(__file__))
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, HIER)
sys.path.insert(0, WURZEL)
from tools.nt_sichern import sichern


def pruefen(kap):
    fehler = []
    ids = set()
    for bl in kap['blaetter']:
        for it in bl['items']:
            if it['id'] in ids:
                fehler.append('doppelte Kennung ' + it['id'])
            ids.add(it['id'])
            if not it.get('prompt'):
                fehler.append('ohne Frage: ' + it['id'])
            p = (it.get('image') or {}).get('path')
            if p and not os.path.exists(os.path.join(WURZEL, p)):
                fehler.append('Zeichnung fehlt: ' + p)
            if it['type'] == 'single' and it['correct'] not in it['options']:
                fehler.append('Loesung nicht unter den Antworten: ' + it['id'])
            if it['type'] == 'single' and len(set(it['options'])) != len(it['options']):
                fehler.append('doppelte Antwort: ' + it['id'])
            if it['type'] == 'multi':
                if not set(it['correct']) <= set(it['options']):
                    fehler.append('Loesung nicht unter den Antworten: ' + it['id'])
                if len(it['correct']) < 2:
                    fehler.append('Mehrfachwahl mit weniger als zwei Loesungen: ' + it['id'])
            if it['type'] == 'order':
                if len(it['order']) < 3:
                    fehler.append('Reihenfolge zu kurz: ' + it['id'])
                if len(set(it['order'])) != len(it['order']):
                    fehler.append('doppelter Schritt in der Reihenfolge: ' + it['id'])
            if it['type'] == 'multi' and len(set(it['options'])) != len(it['options']):
                fehler.append('doppelte Antwort: ' + it['id'])
            if it['type'] == 'input' and not str(it.get('answer', '')).strip():
                fehler.append('ohne Antwort: ' + it['id'])
            if it['type'] == 'spot':
                s = it['spot']
                if not (0 < s['x'] < 1 and 0 < s['y'] < 1):
                    fehler.append('Zeigepunkt ausserhalb der Zeichnung: ' + it['id'])
    return fehler


def main(nr):
    mod = importlib.import_module('nt_kap%02d' % nr)
    kap = mod.kap
    fehler = pruefen(kap)
    if fehler:
        for f in fehler:
            print('  ' + f)
        raise SystemExit('%d Beanstandungen, nichts geschrieben' % len(fehler))
    klar = os.path.join(WURZEL, 'nt', 'kapitel-%02d.json' % nr)
    with open(klar, 'w', encoding='utf-8') as f:
        json.dump(kap, f, ensure_ascii=False, indent=1)
    sichern(klar, os.path.join(WURZEL, 'nt', 'kapitel-%02d.enc' % nr),
            os.path.join(WURZEL, 'schluessel.txt'))
    n = sum(len(b['items']) for b in kap['blaetter'])
    vz = os.path.join(WURZEL, 'nt', 'kapitel.json')
    v = json.load(open(vz, encoding='utf-8'))
    v['kapitel'] = [k for k in v['kapitel'] if k['nummer'] != nr]
    v['kapitel'].append({"nummer": nr, "titel": kap['titel'],
                         "datei": "nt/kapitel-%02d.enc" % nr, "aufgaben": n})
    v['kapitel'].sort(key=lambda k: k['nummer'])
    with open(vz, 'w', encoding='utf-8') as f:
        f.write(json.dumps(v, ensure_ascii=False, indent=1) + '\n')
    print('Kapitel %d: %d Blaetter, %d Aufgaben, eingetragen' %
          (nr, len(kap['blaetter']), n))


if __name__ == '__main__':
    main(int(sys.argv[1]))
