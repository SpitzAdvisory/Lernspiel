# Bildsprache der Diagramme

Eigene Zeichnungen zu den Sachverhalten, nicht Nachzeichnungen des
Lehrmittels. Farben aus dem SPITZ-Brandbook, dieselben Tokens wie die App.

    --ink       #0A2D56   Umriss, Beschriftung
    --graphite  #3F4A5C   zweite Linie, Hilfslinien
    --steel     #3D6A9A   Flaeche kuehl (Knochen, Luft, Venenblut)
    --mint      #4FB8B0   Flaeche Akzent (Knorpel, Alveolen)
    --red       #C46060   Flaeche warm (Arterienblut, Gefahr)
    --green     #3A8F6C   richtig, Pflanzliches
    --amber     #D99A3C   Hervorhebung, Flamme
    --paper     #F7F9FC   Grund
    --grid      #C8D3DE   Raster, Fuellung hell

Regeln:
- Eine Linienstaerke fuer Umrisse (2.5), eine fuer Hilfslinien (1.5).
- Beschriftung in Montserrat, 13 px, Farbe ink, mit Fuehrungslinie.
- Keine Schatten, keine Verlaeufe, keine Fototreue. Form vor Detail.
- viewBox statt fester Groesse, damit die Karte skaliert.
- Jedes Bild traegt seinen Titel als <title> fuer die Vorlesefunktion.

## Technische Regeln

Mehrere Zeichnungen liegen in der App auf derselben Seite. Sie teilen
sich dort den Stilraum und den Namensraum der Bezeichner. Darum:

- Die Wurzel traegt `id="bild-<name>"`. Jede Regel im `<style>` beginnt
  mit diesem Bezeichner, sonst ueberschreiben sich zwei Dateien.
- Jeder interne Bezeichner traegt den Dateinamen als Vorsatz
  (`herz-sp`, `haut-t`). Ein doppelter Bezeichner zieht `url(#...)`
  auf die falsche Zeichnung.
- Ein Element in `<defs>`, das ueber `<use>` geholt wird, erhaelt seine
  Farben als Attribut. Eine Klassenregel greift ueber die Grenze des
  Schattenbaums nicht mehr, sobald sie an die Wurzel gebunden ist.

## Pruefung

    node _qa.js        jede Zeichnung einzeln
    node _sammel.js    alle zusammen auf einer Seite

`_qa.js` rendert jede Datei dreimal, einmal ganz, einmal ohne Text,
einmal nur den Text, und meldet drei Fehler: Text ausserhalb der
Zeichenflaeche, Text auf Text, zu wenig Kontrast zwischen Schrift und
Untergrund. Die Ueberdeckung wird nur berichtet: eine Beschriftung darf
in einer Flaeche liegen, solange sie sich abhebt.

`_sammel.js` vergleicht den errechneten Stil jedes Elements allein und
neben allen anderen. Eine Abweichung heisst, dass die Datei nicht fuer
sich steht.

    node _sprache.js   Satzanfang, Umlaute, Anfuehrungszeichen

`_sprache.js` liest jeden `<text>` und meldet einen Satz, der mit einem
W-Wort beginnt, ohne eine Frage zu sein, dazu das scharfe s, die
deutschen Anfuehrungszeichen und die Behelfsschreibung ae/oe/ue im
Fliesstext. Der `<title>` bleibt davon unberuehrt.

Die Probe auf die Klassen in `<defs>` laeuft seit dem 2.12. mit
`_sammel.js` mit: eine Zeichnung, die ein ueber `<use>` geholtes Element
aus einer Klasse einfaerbt, faellt durch. Der Fehler trat zweimal auf,
bei `ghs.svg` und bei `selektion.svg`, und ist am Bild nur daran zu
erkennen, dass die Form schwarz bleibt.
