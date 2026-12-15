# -*- coding: utf-8 -*-
"""Zeichnet die Bilder zu Kapitel 11, «Ein Mensch entsteht».

Eigene, schematische Zeichnungen in der Bildsprache der App: heller
Grund, marineblaue Beschriftung, wenige Farben. Keine Nachzeichnung des
Lehrmittels.

    python3 gen/nt_bilder11.py
"""
import os

HIER = os.path.dirname(os.path.abspath(__file__))
BILD = os.path.join(os.path.dirname(HIER), 'bilder')

NAVY, GRAU, ROT, BLAU, GRUEN, OCKER, LINIE = (
    '#0A2D56', '#3F4A5C', '#C46060', '#5B86B5', '#2E7357', '#D99A3C', '#C8D3DE')


def kopf(name, titel, w, h):
    return ('<svg id="bild-%s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" '
            'role="img" aria-labelledby="%s-t">\n'
            '<title id="%s-t">%s</title>\n'
            '<style>\n'
            ' #bild-%s .k{font:600 21.5px Montserrat,Helvetica,Arial,sans-serif;fill:%s}\n'
            ' #bild-%s .st{font:600 16.5px Montserrat,Helvetica,Arial,sans-serif;fill:%s;text-anchor:middle}\n'
            ' #bild-%s .lb{font:600 14px Montserrat,Helvetica,Arial,sans-serif;fill:%s}\n'
            ' #bild-%s .le{font:600 14px Montserrat,Helvetica,Arial,sans-serif;fill:%s;text-anchor:end}\n'
            ' #bild-%s .lm{font:600 14px Montserrat,Helvetica,Arial,sans-serif;fill:%s;text-anchor:middle}\n'
            ' #bild-%s .dm{font:14px Montserrat,Helvetica,Arial,sans-serif;fill:%s;text-anchor:middle}\n'
            ' #bild-%s .de{font:14px Montserrat,Helvetica,Arial,sans-serif;fill:%s}\n'
            ' #bild-%s .mer{font:14px Montserrat,Helvetica,Arial,sans-serif;fill:%s;text-anchor:middle}\n'
            ' #bild-%s .ln{stroke:%s;stroke-width:1.6;fill:none}\n'
            ' #bild-%s .hil{stroke:%s;stroke-width:1.4;fill:none;stroke-dasharray:6 5}\n'
            '</style>\n'
            '<defs><marker id="%s-s" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" '
            'markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="%s"/></marker>\n'
            '<marker id="%s-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" '
            'markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="%s"/></marker>\n'
            '<marker id="%s-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" '
            'markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="%s"/></marker></defs>\n'
            '<rect width="%d" height="%d" fill="#F7F9FC"/>\n'
            '<text class="k" x="24" y="34">%s</text>\n'
            % (name, w, h, name, name, titel,
               name, NAVY, name, NAVY, name, NAVY, name, NAVY, name, NAVY,
               name, GRAU, name, GRAU, name, GRAU, name, NAVY, name, LINIE,
               name, NAVY, name, ROT, name, BLAU, w, h, titel))


def txt(k, x, y, s, extra=''):
    return '<text class="%s" x="%g" y="%g"%s>%s</text>\n' % (k, x, y, extra, s)


def zeilen(k, x, y, teile, dy=23):
    out = '<text class="%s" x="%g" y="%g">' % (k, x, y)
    for i, t in enumerate(teile):
        out += '<tspan x="%g"%s>%s</tspan>' % (x, '' if i == 0 else ' dy="%gem"' % (dy / 14.0), t)
    return out + '</text>\n'


def umbruch(text, breite):
    """Bricht an Wortgrenzen, nie mitten im Wort."""
    worte, zeilen_aus, akt = text.split(), [], ''
    for w in worte:
        if akt and len(akt) + 1 + len(w) > breite:
            zeilen_aus.append(akt)
            akt = w
        else:
            akt = (akt + ' ' + w).strip()
    if akt:
        zeilen_aus.append(akt)
    return zeilen_aus


def pfeil(x1, y1, x2, y2, name, farbe='s', breite=2):
    f = {'s': NAVY, 'r': ROT, 'b': BLAU}[farbe]
    return ('<path d="M%g %g L%g %g" stroke="%s" stroke-width="%g" fill="none" '
            'marker-end="url(#%s-%s)"/>\n' % (x1, y1, x2, y2, f, breite, name, farbe))


def speichern(name, inhalt):
    p = os.path.join(BILD, name + '.svg')
    open(p, 'w', encoding='utf-8').write(inhalt + '</svg>\n')
    print('%-26s %6d Bytes' % (name + '.svg', os.path.getsize(p)))


# ------------------------------------------------------------- Keimzellen
def keimzellen():
    n, w, h = 'keimzellen', 1060, 600
    s = kopf(n, 'Eizelle und Samenzelle', w, h)
    s += txt('st', 265, 86, 'Die Eizelle')
    s += ('<circle cx="265" cy="250" r="118" fill="#FBE9DC" stroke="%s" stroke-width="2.4"/>\n'
          '<circle cx="265" cy="250" r="46" fill="#F4CDB4" stroke="%s" stroke-width="2"/>\n'
          % (OCKER, OCKER))
    s += '<circle cx="265" cy="250" r="140" fill="none" stroke="%s" stroke-width="1.6" stroke-dasharray="5 5"/>\n' % OCKER
    s += pfeil(120, 160, 196, 205, n) + txt('le', 116, 158, 'Zellhülle')
    s += pfeil(150, 362, 230, 290, n) + txt('lb', 60, 384, 'Zellkern mit 23 Chromosomen')
    s += pfeil(420, 160, 352, 190, n) + txt('lb', 424, 158, 'Nährstoffe im Zellinneren')
    s += zeilen('dm', 265, 430, ['Die grösste Zelle des Menschen,',
                                 'rund 0,12 mm, von blossem Auge eben noch sichtbar.'])
    s += txt('st', 745, 86, 'Die Samenzelle')
    s += ('<ellipse cx="620" cy="250" rx="52" ry="38" fill="#DCE8F2" stroke="%s" stroke-width="2.4"/>\n'
          '<ellipse cx="614" cy="250" rx="26" ry="20" fill="#BBD2E6" stroke="%s" stroke-width="1.8"/>\n'
          '<rect x="672" y="236" width="56" height="28" rx="10" fill="#DCE8F2" stroke="%s" stroke-width="2.2"/>\n'
          % (BLAU, BLAU, BLAU))
    s += ('<path d="M728 250 C790 206 830 296 884 250 C930 212 960 282 1000 250" '
          'stroke="%s" stroke-width="3.2" fill="none"/>\n' % BLAU)
    s += pfeil(600, 140, 616, 206, n) + txt('lm', 600, 136, 'Kopf')
    s += pfeil(724, 398, 706, 276, n) + txt('lm', 760, 418, 'Mittelstück mit Kraftwerken')
    s += pfeil(880, 150, 880, 224, n) + txt('lm', 880, 146, 'Schwanz zum Schwimmen')
    s += pfeil(566, 340, 606, 272, n) + txt('lb', 470, 362, 'Zellkern mit 23 Chromosomen')
    s += zeilen('dm', 760, 430, ['Rund 0,06 mm lang und nur mit dem Mikroskop zu sehen.',
                                 'Sie trägt kaum Nährstoffe und schwimmt mit dem Schwanz.'])
    s += zeilen('mer', 530, 512, [
        'Keimzellen tragen nur den halben Chromosomensatz: 23 statt 46.',
        'Bei der Befruchtung kommen beide Hälften zusammen, und die erste Zelle des Kindes hat wieder 46.',
        'Das Geschlecht des Kindes entscheidet die Samenzelle: sie trägt ein X oder ein Y.'])
    speichern(n, s)


# ------------------------------------------------------- Menstruationszyklus
def zyklus():
    n, w, h = 'menstruationszyklus', 1060, 540
    s = kopf(n, 'Der Menstruationszyklus dauert etwa 28 Tage', w, h)
    x0, x1, y = 110, 980, 300
    s += '<path d="M%g %g L%g %g" class="ln"/>\n' % (x0, y, x1 + 20, y)
    for t in range(0, 29, 7):
        x = x0 + (x1 - x0) * t / 28.0
        s += '<path d="M%g %g L%g %g" class="ln"/>\n' % (x, y, x, y + 10)
        s += txt('lm', x, y + 32, 'Tag %d' % (t if t else 1))
    # Schleimhaut als Flaeche
    s += ('<path d="M110 300 L110 282 C240 272 250 214 420 196 C600 178 760 186 980 182 '
          'L980 300 Z" fill="#F3D9D9" stroke="%s" stroke-width="2"/>\n' % ROT)
    s += ('<path d="M110 282 C240 272 250 214 420 196 C600 178 760 186 980 182" '
          'stroke="%s" stroke-width="2.6" fill="none"/>\n' % ROT)
    s += txt('lb', 300, 182, 'Die Gebärmutterschleimhaut wächst')
    s += pfeil(330, 192, 352, 224, n, 'r')
    # Menstruation
    s += '<rect x="110" y="196" width="155" height="104" fill="#E8C4C4" opacity="0.75"/>\n'
    s += zeilen('lm', 188, 108, ['Tag 1 bis 5:', 'die Menstruation'])
    s += pfeil(188, 146, 188, 190, n, 'r')
    # Eisprung
    xe = x0 + (x1 - x0) * 14 / 28.0
    s += '<path d="M%g 120 L%g 294" class="hil"/>\n' % (xe, xe)
    s += '<circle cx="%g" cy="196" r="13" fill="#FBE9DC" stroke="%s" stroke-width="2.4"/>\n' % (xe, OCKER)
    s += zeilen('lm', xe, 100, ['Tag 14: der Eisprung', 'Die Eizelle verlässt den Eierstock.'])
    s += txt('lm', 790, 150, 'Die Schleimhaut bleibt dick und wartet')
    s += zeilen('mer', 530, 404, [
        'Die Eizelle ist nach dem Eisprung etwa einen Tag lang befruchtungsfähig.',
        'Bleibt die Befruchtung aus, stirbt sie ab, die Schleimhaut löst sich, und der Zyklus beginnt von vorne.',
        'Wird die Eizelle befruchtet, bleibt die Schleimhaut erhalten und das Kind nistet sich darin ein.'])
    s += zeilen('mer', 530, 502, [
        'Gesteuert wird der Zyklus von Hormonen. Die Länge schwankt von Frau zu Frau und von Monat zu Monat.'])
    speichern(n, s)


# -------------------------------------------------------------- Befruchtung
def befruchtung():
    n, w, h = 'befruchtung', 1060, 600
    s = kopf(n, 'Von der Befruchtung bis zur Einnistung', w, h)
    # Gebaermutter schematisch
    s += ('<path d="M330 430 C330 300 400 250 530 250 C660 250 730 300 730 430 '
          'C730 480 660 500 530 500 C400 500 330 480 330 430 Z" '
          'fill="#FDF2E8" stroke="%s" stroke-width="2.4"/>\n' % OCKER)
    s += txt('lm', 530, 486, 'Gebärmutter')
    # Eileiter links und rechts
    s += ('<path d="M330 320 C250 250 180 240 140 268" stroke="%s" stroke-width="12" '
          'fill="none" stroke-linecap="round" opacity="0.35"/>\n' % OCKER)
    s += ('<path d="M730 320 C810 250 880 240 920 268" stroke="%s" stroke-width="12" '
          'fill="none" stroke-linecap="round" opacity="0.35"/>\n' % OCKER)
    s += '<ellipse cx="126" cy="276" rx="34" ry="24" fill="#FBE9DC" stroke="%s" stroke-width="2.2"/>\n' % OCKER
    s += '<ellipse cx="934" cy="276" rx="34" ry="24" fill="#FBE9DC" stroke="%s" stroke-width="2.2"/>\n' % OCKER
    s += txt('lm', 126, 334, 'Eierstock')
    s += txt('lm', 876, 222, 'Eileiter')
    # Stationen: Zelle, daneben die Nummer, darueber die Beschriftung
    st = [(126, 276, '1', 'Eisprung', -1),
          (300, 250, '2', 'Befruchtung', -1),
          (430, 286, '3', 'erste Teilungen', 1),
          (560, 318, '4', '16 Zellen', -1),
          (620, 400, '5', 'Einnistung', 1)]
    s += ('<path d="M160 282 C230 268 260 256 286 252" stroke="%s" stroke-width="2.4" '
          'fill="none" marker-end="url(#%s-s)" stroke-dasharray="7 5"/>\n' % (NAVY, n))
    s += ('<path d="M316 256 C360 266 396 276 414 280" stroke="%s" stroke-width="2.4" '
          'fill="none" marker-end="url(#%s-s)" stroke-dasharray="7 5"/>\n' % (NAVY, n))
    s += ('<path d="M446 292 C490 304 520 312 542 316" stroke="%s" stroke-width="2.4" '
          'fill="none" marker-end="url(#%s-s)" stroke-dasharray="7 5"/>\n' % (NAVY, n))
    s += ('<path d="M574 332 C598 356 610 376 616 386" stroke="%s" stroke-width="2.4" '
          'fill="none" marker-end="url(#%s-s)" stroke-dasharray="7 5"/>\n' % (NAVY, n))
    s += '<circle cx="300" cy="250" r="14" fill="#FBE9DC" stroke="%s" stroke-width="2"/>\n' % OCKER
    s += '<ellipse cx="282" cy="232" rx="11" ry="8" fill="#DCE8F2" stroke="%s" stroke-width="1.6"/>\n' % BLAU
    s += '<circle cx="430" cy="286" r="14" fill="#F4CDB4" stroke="%s" stroke-width="2"/>\n' % OCKER
    s += '<path d="M430 272 L430 300" stroke="%s" stroke-width="1.6"/>\n' % OCKER
    for dx, dy in ((-7, -7), (7, -7), (-7, 7), (7, 7)):
        s += ('<circle cx="%g" cy="%g" r="7" fill="#F4CDB4" stroke="%s" stroke-width="1.4"/>\n'
              % (560 + dx, 318 + dy, OCKER))
    s += '<circle cx="620" cy="400" r="13" fill="#E8C4C4" stroke="%s" stroke-width="2"/>\n' % ROT
    for x, y, nr, name, oben in st:
        ny = y - 30 if oben < 0 else y + 30
        s += '<circle cx="%g" cy="%g" r="13" fill="%s"/>\n' % (x + 26, ny, NAVY)
        s += ('<text class="lm" x="%g" y="%g" style="fill:#FFFFFF">%s</text>\n'
              % (x + 26, ny + 5, nr))
        s += txt('lm', x + 26, ny - 24 if oben < 0 else ny + 30, name)
    s += zeilen('mer', 530, 548, [
        'Befruchtet wird die Eizelle im Eileiter, und nur eine einzige Samenzelle dringt ein.',
        'Auf dem Weg zur Gebärmutter teilt sich die Zelle immer weiter. Nach etwa einer Woche nistet sich der Keim',
        'in der Schleimhaut ein. Von da an versorgt ihn der Körper der Mutter.'])
    speichern(n, s)


# ------------------------------------------------------------ Schwangerschaft
def schwangerschaft():
    n, w, h = 'schwangerschaft', 1060, 600
    s = kopf(n, 'Die Entwicklung im Mutterleib', w, h)
    sp = [(190, '4. Woche', '5 mm', 'Herz, Gehirn und Rückenmark legen sich an.', 26),
          (430, '9. Woche', '3 cm', 'Arme, Beine, Finger und Zehen sind da; ab jetzt heisst es Fötus.', 46),
          (670, '15. Woche', '12 cm', 'Das Kind bewegt sich, Haare und Nägel wachsen.', 70),
          (900, '40. Woche', '50 cm', 'Das Kind ist reif und wird geboren.', 100)]
    for x, wo, gr, text, r in sp:
        s += txt('st', x, 96, wo)
        s += '<circle cx="%g" cy="212" r="%g" fill="#FDF2E8" stroke="%s" stroke-width="2.2"/>\n' % (x, r, OCKER)
        s += ('<path d="M%g %g C%g %g %g %g %g %g" stroke="%s" stroke-width="%g" fill="none" '
              'stroke-linecap="round"/>\n'
              % (x - r * 0.3, 212 - r * 0.35, x + r * 0.45, 212 - r * 0.5,
                 x + r * 0.5, 212 + r * 0.45, x - r * 0.2, 212 + r * 0.5, OCKER, max(3, r * 0.12)))
        s += ('<circle cx="%g" cy="%g" r="%g" fill="%s"/>\n'
              % (x - r * 0.3, 212 - r * 0.35, max(2.5, r * 0.11), OCKER))
        s += txt('lm', x, 334, gr)
        s += zeilen('dm', x, 360, umbruch(text, 28), 21)
    s += zeilen('mer', 530, 472, [
        'Die Schwangerschaft dauert rund 40 Wochen, gerechnet ab dem letzten Zyklusbeginn.',
        'In den ersten acht Wochen heisst das werdende Kind Embryo, danach Fötus.',
        'Die Kreise zeigen die Verhältnisse, nicht die wahre Grösse.'])
    s += zeilen('mer', 530, 560, [
        'Alkohol, Nikotin und viele Medikamente gelangen über das Blut der Mutter zum Kind und schaden ihm.'])
    speichern(n, s)


# ----------------------------------------------------------------- Zwillinge
def zwillinge():
    n, w, h = 'zwillinge', 1060, 620
    s = kopf(n, 'Zweieiige und eineiige Zwillinge', w, h)
    s += txt('st', 280, 86, 'Zweieiige Zwillinge')
    s += txt('st', 780, 86, 'Eineiige Zwillinge')
    s += '<path d="M530 70 L530 470" class="hil"/>\n'
    # zweieiig: zwei Eizellen, zwei Samenzellen
    s += txt('lm', 280, 124, 'zwei Eizellen, zwei Samenzellen')
    s += '<ellipse cx="200" cy="156" rx="14" ry="10" fill="#DCE8F2" stroke="%s" stroke-width="1.8"/>\n' % BLAU
    s += '<ellipse cx="360" cy="156" rx="14" ry="10" fill="#DCE8F2" stroke="%s" stroke-width="1.8"/>\n' % BLAU
    s += '<circle cx="200" cy="212" r="26" fill="#FBE9DC" stroke="%s" stroke-width="2.2"/>\n' % OCKER
    s += '<circle cx="360" cy="212" r="26" fill="#FBE9DC" stroke="%s" stroke-width="2.2"/>\n' % OCKER
    s += pfeil(200, 248, 200, 300, n) + pfeil(360, 248, 360, 300, n)
    s += '<circle cx="200" cy="342" r="30" fill="#E8C4C4" stroke="%s" stroke-width="2.2"/>\n' % ROT
    s += '<circle cx="360" cy="342" r="30" fill="#DCE8F2" stroke="%s" stroke-width="2.2"/>\n' % BLAU
    s += zeilen('dm', 280, 412, ['Die beiden sind Geschwister wie andere auch:',
                                 'ihr Erbgut ist verschieden, und das Geschlecht kann verschieden sein.'])
    # eineiig: eine Eizelle, eine Samenzelle, Teilung
    s += txt('lm', 780, 124, 'eine Eizelle, eine Samenzelle')
    s += '<ellipse cx="780" cy="156" rx="14" ry="10" fill="#DCE8F2" stroke="%s" stroke-width="1.8"/>\n' % BLAU
    s += '<circle cx="780" cy="212" r="26" fill="#FBE9DC" stroke="%s" stroke-width="2.2"/>\n' % OCKER
    s += pfeil(780, 248, 780, 276, n)
    s += '<circle cx="780" cy="296" r="16" fill="#F4CDB4" stroke="%s" stroke-width="2"/>\n' % OCKER
    s += '<path d="M780 282 L780 310" stroke="%s" stroke-width="1.6"/>\n' % OCKER
    s += txt('le', 744, 268, 'die Zelle teilt sich')
    s += pfeil(762, 306, 712, 326, n) + pfeil(798, 306, 848, 326, n)
    s += '<circle cx="686" cy="348" r="30" fill="#E8C4C4" stroke="%s" stroke-width="2.2"/>\n' % ROT
    s += '<circle cx="874" cy="348" r="30" fill="#E8C4C4" stroke="%s" stroke-width="2.2"/>\n' % ROT
    s += zeilen('dm', 780, 412, ['Beide stammen aus derselben befruchteten Eizelle:',
                                 'ihr Erbgut ist gleich, und das Geschlecht ist dasselbe.'])
    s += zeilen('mer', 530, 508, [
        'Zweieiige Zwillinge entstehen, wenn zwei Eizellen zugleich springen und beide befruchtet werden.',
        'Eineiige entstehen, wenn sich die befruchtete Eizelle in den ersten Tagen teilt und beide Hälften weiterwachsen.',
        'Rund zwei Drittel aller Zwillinge sind zweieiig.'])
    speichern(n, s)


# ------------------------------------------------------------------ Plazenta
def plazenta():
    n, w, h = 'plazenta', 1060, 620
    s = kopf(n, 'Die Plazenta versorgt das Kind', w, h)
    s += '<rect x="90" y="110" width="400" height="330" rx="18" fill="#F3D9D9" stroke="%s" stroke-width="2"/>\n' % ROT
    s += txt('st', 290, 142, 'Blut der Mutter')
    s += '<rect x="570" y="110" width="400" height="330" rx="18" fill="#DCE8F2" stroke="%s" stroke-width="2"/>\n' % BLAU
    s += txt('st', 770, 142, 'Blut des Kindes')
    s += '<rect x="500" y="110" width="60" height="330" fill="#EDE3D6" stroke="%s" stroke-width="2"/>\n' % OCKER
    s += txt('lm', 530, 468, 'die trennende Wand')
    s += pfeil(440, 226, 630, 226, n, 'r', 2.6)
    s += txt('lb', 300, 214, 'Sauerstoff und Nährstoffe')
    s += pfeil(630, 316, 440, 316, n, 'b', 2.6)
    s += txt('lb', 640, 304, 'Kohlenstoffdioxid und Abfall')
    s += ('<path d="M820 360 C860 386 880 404 896 416" stroke="%s" stroke-width="10" '
          'fill="none" stroke-linecap="round" opacity="0.5"/>\n' % BLAU)
    s += '<circle cx="920" cy="432" r="18" fill="#DCE8F2" stroke="%s" stroke-width="2.2"/>\n' % BLAU
    s += txt('le', 800, 372, 'Nabelschnur zum Kind')
    s += zeilen('mer', 530, 520, [
        'Die beiden Blutkreisläufe berühren sich nie. Ausgetauscht wird allein durch die Wand hindurch.',
        'Alkohol, Nikotin und viele Medikamente gehen denselben Weg wie die Nährstoffe und erreichen das Kind.',
        'Darum schadet Rauchen in der Schwangerschaft auch dem ungeborenen Kind.'])
    speichern(n, s)


# ----------------------------------------------------------------- Verhütung
def verhuetung():
    n, w, h = 'verhuetung', 1060, 560
    s = kopf(n, 'Die drei Wege der Empfängnisverhütung', w, h)
    sp = [(200, 'Hormone', ['Pille, Pflaster, Ring'],
           'Sie verhindern den Eisprung.'),
          (530, 'Barriere', ['Kondom, Diaphragma'],
           'Sie halten die Samenzellen zurück. Das Kondom schützt auch vor Krankheiten.'),
          (860, 'In der Gebärmutter', ['Spirale'],
           'Sie verhindert die Einnistung.')]
    for x, titel, mittel, wirkung in sp:
        s += '<rect x="%g" y="100" width="280" height="250" rx="16" fill="#FFFFFF" stroke="%s" stroke-width="2"/>\n' % (x - 140, LINIE)
        s += txt('st', x, 136, titel)
        s += txt('lm', x, 186, mittel[0])
        s += zeilen('dm', x, 240, umbruch(wirkung, 32), 21)
    s += '<circle cx="200" cy="312" r="15" fill="#FBE9DC" stroke="%s" stroke-width="2"/>\n' % OCKER
    s += '<rect x="514" y="298" width="34" height="26" rx="8" fill="#DCE8F2" stroke="%s" stroke-width="2"/>\n' % BLAU
    s += '<path d="M876 300 L908 300 M892 300 L892 328" stroke="%s" stroke-width="3.4" fill="none"/>\n' % GRUEN
    s += zeilen('mer', 530, 420, [
        'Sicher ist keines der Mittel zu hundert Prozent; richtig angewendet schützen sie aber gut.',
        'Vor Krankheiten, die beim Geschlechtsverkehr übertragen werden, schützt allein das Kondom.',
        'Welches Mittel passt, bespricht man mit der Ärztin oder dem Arzt.'])
    speichern(n, s)


if __name__ == '__main__':
    keimzellen()
    zyklus()
    befruchtung()
    schwangerschaft()
    zwillinge()
    plazenta()
    verhuetung()
