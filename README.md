# SPITZ Lernen

Lern- und Übungsprogramm für die Kinder der Familie Spitz. Eine einzige
HTML-Datei ohne Bauschritt: `index.html` öffnet sich auf dem iPhone, auf
dem iPad und im Browser und läuft auch ohne Netz.

## Die vollständige Dokumentation

`docs/20261219_SPITZ-Lernen_Dokumentation_V1.md` beschreibt die
Anwendung so, dass eine aussenstehende Person sie verstehen und neu
bauen kann: Ablage, Vermittler, Spiele, Aufgabentypen, Durchgang,
Münzregel, Schule und Coach, dazu Prüfung und Auslieferung.

## Der Wortschatz liegt verschlüsselt bei

Dieses Repository liegt offen und wird über GitHub Pages ausgeliefert.
Der Wortschatz von dis donc! ist die Zusammenstellung des
Lehrmittelverlags Zürich und steht darum nicht lesbar darin. Er reist
als `vocabulaire.enc` mit, AES-256-GCM, und wird im Gerät entschlüsselt.

Den Schlüssel hält der Vermittler. Das Kennwort der Familie wird
**einmal für die ganze Familie** eingegeben, auf einem beliebigen Gerät:
die App holt den Schlüssel über `/wortschatz`, legt ihn lokal ab und
schreibt ihn zusätzlich als `schluessel.json` in die Datenablage. Jedes
andere Gerät findet ihn beim Start dort, sobald es mit Dropbox verbunden
ist, und fragt nicht mehr nach. Ohne Freischaltung fehlen genau diese
Themen, alles andere läuft.

Der Schlüssel steht damit im Klartext im privaten Dropbox-App-Ordner,
neben den Profilen und Protokollen der Kinder. Geschützt werden muss das
offene Repository, und dort bleibt der Wortschatz verschlüsselt.

| Datei | Ort | Inhalt |
|---|---|---|
| `vocabulaire.enc` | Repository | Geheimtext, 51 Themen, 1503 Einträge |
| `vocabulaire.json` | Repository, `Lernspiel\App\Keys` | Klartext, in `.gitignore` ausgeschlossen |
| `schluessel.txt` | Repository, `Lernspiel\App\Keys` | Schlüssel, in `.gitignore` ausgeschlossen |
| `WORTSCHATZ_SCHLUESSEL` | Vermittler, Geheimnis | derselbe Schlüssel |
| `WORTSCHATZ_WORT` | Vermittler, Geheimnis | Kennwort der Familie |

Ändert sich der Wortschatz, wird `vocabulaire.json` geändert und neu
verschlüsselt:

```
python3 tools/wortschatz.py vocabulaire.json vocabulaire.enc schluessel.txt
```

Der Schlüssel bleibt derselbe, der Vermittler braucht nichts.

## dis donc! 8 und 9: die Unité 1

Von Band 7 sind alle sechs Unités erfasst und gebaut. Von Band 8 hält die
Erfassung vom 29. November nur die Unité 1 «Une école exceptionnelle», von
Band 9 nur «Notre coloc»; beide haben seit dem 1. Dezember dieselben vier
Aufgabenformen wie Band 7. Für die übrigen Unités braucht es eine neue
Erfassung.

Die Sätze in der App sind eigene. Aus dem Lehrmittel stammt, **was** geübt
wird — bei Band 8 die Possessivbegleiter, die Verneinung und dire, lire,
écrire; bei Band 9 die Angleichung des Adjektivs, der Komparativ und das
Imparfait —, nicht der Wortlaut. Der Wortlaut des Verlags steht in den
Gesamtsätzen im Repository.

## Zwei Ablagen und die Auslieferung

Am 30. November 2026 von drei Ablagen auf zwei zusammengelegt. Dropbox
`usp\Lernspiel Source` ist geleert. Jede der 1628 Dateien war vorher
bitgleich im Repository, im damaligen Ablage-Archiv oder in `origin/main`
nachgewiesen; 26 davon hatten keine zweite Kopie und liegen seit diesem Tag
unter `Lernspiel\App`. Am selben Tag kam das Versionsarchiv dazu: die 63
Masterdateien V26 bis V102, der QR-Code V1 und das Zip der Spielstände
lagen unter `OneDrive - spitz.org\Ablage\_Archive\Lernspiel`, also im
verwaisten Zweig, den kein Konto synchronisiert. Sie liegen jetzt in
`App\Archive\Master` und `App\Archive`.

| Ort | Aufgabe |
|---|---|
| `Repository\7_Private\4_IT_and_Systems\Lernspiel` | Quellen und Archiv: Captures, Gesamtsätze, `App\Card_Packs`, `App\Keys`, `App\Tools`, `App\Archive` |
| `Dropbox\Apps\Lernspiel-Spitz` | der Betrieb: Profile, Protokolle, Spiele, Karten, Pause |
| GitHub `SpitzAdvisory/Lernspiel` samt Pages | Code, Tests, Auslieferung |

Der Datenordner `Apps\Lernspiel-Spitz` ist ein Dropbox-App-Ordner. Die App
adressiert alles relativ dazu, also `/logs/…` und `/pause/…`, und Dropbox
setzt den Namen aus dem App-Namen. Umbenennen oder Verschieben trennt jedes
verbundene Gerät.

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
