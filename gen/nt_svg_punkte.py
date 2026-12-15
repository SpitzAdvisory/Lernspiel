# -*- coding: utf-8 -*-
"""Listet die Punkte einer Zeichnung, damit die Zeigeaufgaben treffen.

    python3 gen/nt_svg_punkte.py bilder/energieberg.svg [bilder/...]

Fuer jede Zeichnung kommen die Beschriftungen und die groesseren Formen
mit ihrem Mittelpunkt, umgerechnet auf 0 bis 1 der viewBox. Die Werte
gehen so in die spot-Aufgaben der Kapiteldateien.
"""
import re, sys, xml.etree.ElementTree as ET

NS = '{http://www.w3.org/2000/svg}'


def zahl(v, standard=0.0):
    try:
        return float(re.sub(r'[^0-9.+-eE]', '', str(v)))
    except Exception:
        return standard


def mitte(el):
    """Mittelpunkt einer Form, oder None."""
    tag = el.tag.replace(NS, '')
    g = el.attrib
    if tag in ('circle', 'ellipse'):
        return zahl(g.get('cx')), zahl(g.get('cy'))
    if tag == 'rect':
        return zahl(g.get('x')) + zahl(g.get('width')) / 2, zahl(g.get('y')) + zahl(g.get('height')) / 2
    if tag == 'line':
        return (zahl(g.get('x1')) + zahl(g.get('x2'))) / 2, (zahl(g.get('y1')) + zahl(g.get('y2'))) / 2
    if tag in ('path', 'polygon', 'polyline'):
        d = g.get('d') or g.get('points') or ''
        p = [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', d)]
        if len(p) < 4:
            return None
        xs, ys = p[0::2], p[1::2]
        return (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    return None


def gross(el):
    """Nur Formen, die man auch treffen kann."""
    tag = el.tag.replace(NS, '')
    g = el.attrib
    if tag in ('circle',):
        return zahl(g.get('r')) >= 8
    if tag == 'ellipse':
        return zahl(g.get('rx')) >= 8 or zahl(g.get('ry')) >= 8
    if tag == 'rect':
        return zahl(g.get('width')) >= 16 and zahl(g.get('height')) >= 16
    if tag in ('path', 'polygon', 'polyline'):
        return True
    return False


def versatz(el):
    """Verschiebung und Massstab aus dem transform-Attribut."""
    t = el.get('transform') or ''
    dx = dy = 0.0
    sx = sy = 1.0
    for art, arg in re.findall(r'(translate|scale|matrix)\s*\(([^)]*)\)', t):
        p = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?', arg)]
        if art == 'translate' and p:
            dx += p[0]
            dy += p[1] if len(p) > 1 else 0.0
        elif art == 'scale' and p:
            sx *= p[0]
            sy *= p[1] if len(p) > 1 else p[0]
        elif art == 'matrix' and len(p) >= 6:
            sx *= p[0]
            sy *= p[3]
            dx += p[4]
            dy += p[5]
    return dx, dy, sx, sy


def gehen(el, dx, dy, sx, sy, aus):
    """Geht den Baum durch und sammelt Punkte in Zeichnungskoordinaten."""
    ddx, ddy, dsx, dsy = versatz(el)
    dx, dy = dx + ddx * sx, dy + ddy * sy
    sx, sy = sx * dsx, sy * dsy
    tag = el.tag.replace(NS, '')
    if tag == 'text':
        t = ''.join(el.itertext()).strip()
        if t:
            aus.append(('text', dx + zahl(el.get('x')) * sx,
                        dy + zahl(el.get('y')) * sy,
                        el.get('class') or '-', t[:70]))
    elif gross(el):
        m = mitte(el)
        if m:
            aus.append(('form', dx + m[0] * sx, dy + m[1] * sy,
                        el.get('class') or el.get('id') or tag, tag))
    for kind in el:
        gehen(kind, dx, dy, sx, sy, aus)


def zeigen(pfad):
    wurzel = ET.parse(pfad).getroot()
    vb = (wurzel.get('viewBox') or '0 0 1000 1000').split()
    bx, by, bw, bh = [float(v) for v in vb]
    aus = []
    gehen(wurzel, 0.0, 0.0, 1.0, 1.0, aus)
    print('=== %s  viewBox %g %g' % (pfad, bw, bh))
    for art in ('text', 'form'):
        print('--- ' + ('Beschriftungen' if art == 'text' else 'Formen'))
        for e in aus:
            if e[0] != art:
                continue
            print('  %.3f %.3f  [%s] %s' % ((e[1] - bx) / bw, (e[2] - by) / bh,
                                            e[3], e[4]))


if __name__ == '__main__':
    for p in sys.argv[1:]:
        zeigen(p)
