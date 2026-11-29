# -*- coding: utf-8 -*-
"""Den dis-donc-Wortschatz verschluesseln.

Der Wortschatz ist die Zusammenstellung des Lehrmittelverlags Zuerich.
Das Repository liegt offen, also steht dort nur der Geheimtext. Der
Klartext `vocabulaire.json` gehoert in die Dropbox und ist in
.gitignore ausgeschlossen; der Schluessel liegt als Geheimnis beim
Vermittler und kommt nie in eine Datei des Repositories.

    python3 tools/wortschatz.py vocabulaire.json vocabulaire.enc <schluessel.txt>

Der Geheimtext traegt vorn die 12 Byte des Nonce, dahinter AES-256-GCM.
Ohne Schluesseldatei wird ein neuer Schluessel erzeugt und ausgegeben;
er gehoert dann als WORTSCHATZ_SCHLUESSEL in den Vermittler.
"""
import base64, json, os, sys

def main():
    if len(sys.argv) not in (3, 4): raise SystemExit(__doc__)
    quelle, ziel = sys.argv[1], sys.argv[2]
    daten = json.load(open(quelle, encoding='utf-8'))
    if not isinstance(daten, list) or not daten: raise SystemExit('leere Liste')
    roh = json.dumps(daten, ensure_ascii=False, separators=(',', ':')).encode('utf-8')

    if len(sys.argv) == 4 and os.path.exists(sys.argv[3]):
        schluessel = base64.b64decode(open(sys.argv[3]).read().strip())
        neu = False
    else:
        schluessel = os.urandom(32); neu = True
    if len(schluessel) != 32: raise SystemExit('der Schluessel misst nicht 32 Byte')

    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    nonce = os.urandom(12)
    open(ziel, 'wb').write(nonce + AESGCM(schluessel).encrypt(nonce, roh, None))

    print('%d Themen, %d Eintraege, %d Bytes Geheimtext'
          % (len(daten), sum(len(t[5]) for t in daten), os.path.getsize(ziel)))
    if neu:
        if len(sys.argv) == 4: open(sys.argv[3], 'w').write(base64.b64encode(schluessel).decode() + '\n')
        print('neuer Schluessel:', base64.b64encode(schluessel).decode())

if __name__ == '__main__':
    main()
