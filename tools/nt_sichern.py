# -*- coding: utf-8 -*-
"""Verschluesselt eine Kapiteldatei fuer Natur und Technik.

Der Klartext verlaesst das Repository nur verschluesselt, wie bei den
Wortschaetzen. Der Schluessel wird aus schluessel.txt gelesen und nirgends
ausgegeben.
"""
import base64, json, os, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


def sichern(quelle, ziel, schluesseldatei='schluessel.txt'):
    k = base64.b64decode(open(schluesseldatei).read().strip())
    if len(k) != 32:
        raise SystemExit('der Schluessel misst nicht 32 Byte')
    roh = json.dumps(json.load(open(quelle, encoding='utf-8')),
                     ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    nonce = os.urandom(12)
    open(ziel, 'wb').write(nonce + AESGCM(k).encrypt(nonce, roh, None))
    print('%d Bytes Klartext, %d Bytes Geheimtext' % (len(roh), os.path.getsize(ziel)))


if __name__ == '__main__':
    sichern(sys.argv[1], sys.argv[2])
