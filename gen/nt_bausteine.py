# -*- coding: utf-8 -*-
"""Die Bausteine der Kapiteldateien fuer Natur und Technik.

    from nt_bausteine import bau
    spot, wort, wahl, mehr, reihe = bau("k13")

Jede Aufgabe traegt die Zeichnung, auf die sie sich bezieht, und einen
Hinweis, der zum Nachdenken fuehrt statt die Loesung zu nennen.
"""


def bau(K):
    def bild(b):
        return {"path": "bilder/%s.svg" % b}

    def spot(i, b, prompt, begriff, x, y, r=0.05, hint=None):
        return {"id": "%s-%s-ort%d" % (K, b, i), "type": "spot", "prompt": prompt,
                "spot": {"x": x, "y": y, "r": r}, "begriff": begriff,
                "hints": [hint] if hint else [], "image": bild(b)}

    def wort(i, b, prompt, antwort, hint=None):
        return {"id": "%s-%s-wort%d" % (K, b, i), "type": "input", "prompt": prompt,
                "answer": antwort, "hints": [hint] if hint else [], "image": bild(b)}

    def wahl(i, b, prompt, richtig, falsch, hint=None):
        return {"id": "%s-%s-frage%d" % (K, b, i), "type": "single", "prompt": prompt,
                "options": [richtig] + list(falsch), "correct": richtig,
                "hints": [hint] if hint else [], "image": bild(b)}

    def mehr(i, b, prompt, richtig, falsch, hint=None):
        return {"id": "%s-%s-mehr%d" % (K, b, i), "type": "multi", "prompt": prompt,
                "options": list(richtig) + list(falsch), "correct": list(richtig),
                "hints": [hint] if hint else [], "image": bild(b)}

    def reihe(i, b, prompt, folge, hint=None):
        return {"id": "%s-%s-reihe%d" % (K, b, i), "type": "order", "prompt": prompt,
                "order": list(folge), "hints": [hint] if hint else [], "image": bild(b)}

    return spot, wort, wahl, mehr, reihe
