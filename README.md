# SPITZ Lernen

Lern- und Übungsprogramm für die Kinder der Familie Spitz. Eine einzige
HTML-Datei ohne Bauschritt: `index.html` öffnet sich auf dem iPhone, auf
dem iPad und im Browser und läuft auch ohne Netz.

## Der Wortschatz liegt verschlüsselt bei

Dieses Repository liegt offen und wird über GitHub Pages ausgeliefert.
Der Wortschatz von dis donc! ist die Zusammenstellung des
Lehrmittelverlags Zürich und steht darum nicht lesbar darin. Er reist
als `vocabulaire.enc` mit, AES-256-GCM, und wird im Gerät entschlüsselt.

Den Schlüssel hält der Vermittler. Die App fragt einmal je Gerät nach
dem Kennwort der Familie, holt den Schlüssel über `/wortschatz` und
legt ihn lokal ab; danach stehen die Themen bei jedem Start bereit.
Ohne Freischaltung fehlen genau diese Themen, alles andere läuft.

| Datei | Ort | Inhalt |
|---|---|---|
| `vocabulaire.enc` | Repository | Geheimtext, 51 Themen, 1503 Einträge |
| `vocabulaire.json` | Dropbox, `Lernspiel Source` | Klartext, in `.gitignore` ausgeschlossen |
| `schluessel.txt` | Dropbox, `Lernspiel Source` | Schlüssel, in `.gitignore` ausgeschlossen |
| `WORTSCHATZ_SCHLUESSEL` | Vermittler, Geheimnis | derselbe Schlüssel |
| `WORTSCHATZ_WORT` | Vermittler, Geheimnis | Kennwort der Familie |

Ändert sich der Wortschatz, wird `vocabulaire.json` geändert und neu
verschlüsselt:

```
python3 tools/wortschatz.py vocabulaire.json vocabulaire.enc schluessel.txt
```

Der Schlüssel bleibt derselbe, der Vermittler braucht nichts.

## Spiele nach Anlass

Jedes Spiel kann an einen Anlass gebunden sein: ein Datumsfenster im
Jahr, einen Geburtstag, einen Feiertag, die Schulferien, eine
Wetterlage oder eine Reise. Ohne Anlass ist es immer da. Gelöscht wird
keines; was nicht passt, ruht, und der Schalter «Alle Spiele zeigen»
unter Verwaltung holt alles hervor.

`anlaesse.json` trägt die Daten: die Schulferien der Stadt St. Gallen
bis Sommer 2028, die Feiertage des Kantons für vier Jahre und die
Geburtstage. Ostern ist gerechnet. Eine Reise trägt Urs in der
Verwaltung ein; sie liegt über dem, was in der Datei steht.

Die Wetterlage erwartet die App als `wetter.json` im Datenordner, mit
`{"tag":"JJJJ-MM-TT","lage":"regen"}`. Eine Lage von gestern zählt
nicht. Die Datei legt eine Aufgabe am Morgen ab; ohne sie bleibt der
wetterabhängige Anlass unerfüllt und alles andere läuft.

## Prüfen

```
cd tests && node alles.js
```

Die Datei sucht sich die Prüfdateien selbst zusammen und prüft die App
im Browser. Jede Prüfdatei nimmt sich einen freien Port vom
Betriebssystem; feste Portnummern liessen den Lauf an der Reihenfolge
scheitern, und am 30.11.2026 fielen in drei Läufen fünf verschiedene
Dateien aus, jede einzeln grün. Kommt ein Browser trotzdem nicht hoch,
läuft die Datei ein zweites Mal, und die Zeile sagt es. `tests/wortschatz.js` hält fest, dass kein Eintrag im
Klartext in `index.html` steht, dass die App ohne Freischaltung läuft
und dass mit dem Schlüssel alle 51 Themen wieder dastehen. Die vier
Prüfdateien, die den Wortschatz brauchen, melden ihn aus
`vocabulaire.json` an und überspringen sich, wo die Datei fehlt — im
offenen Repository fehlt sie. `nachricht.json` nennt die ausgelieferte
Fassung; stimmt sie nicht mit `APPVER` überein, schlägt `tests/band.js`
fehl.
