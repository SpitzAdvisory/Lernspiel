# SPITZ Lernen

Lern- und Übungsprogramm für die Kinder der Familie Spitz. Eine einzige
HTML-Datei ohne Bauschritt: `index.html` öffnet sich auf dem iPhone, auf
dem iPad und im Browser und läuft auch ohne Netz.

## Diese Ausgabe ist die öffentliche

Dieses Repository liegt offen und wird über GitHub Pages ausgeliefert.
Die `index.html` hier ist darum **nicht** der Meister, sondern die
geschnittene Ausgabe: der dis-donc-Wortschatz fehlt ihr.

Der Wortschatz ist die Zusammenstellung des Lehrmittelverlags Zürich.
Er gehört nicht in ein offenes Repository, wohl aber in die Spielkopie
der Kinder.

| Ort | Inhalt |
|---|---|
| `Dropbox (Privat)\Lernspiel Source\index.html` | Meister, vollständig |
| `Dropbox (Privat)\Apps\Lernspiel-Spitz\index.html` | Spielkopie der Kinder, vollständig |
| dieses Repository, GitHub Pages | geschnittene Ausgabe ohne den Wortschatz |

Wer die App ändert, ändert den Meister in der Dropbox. Die Ausgabe für
dieses Repository entsteht daraus:

```
python3 tools/oeffentlich.py <meister>/index.html index.html
```

Das Skript schneidet genau den Bereich zwischen den Marken `VOC-ANFANG`
und `VOC-ENDE` heraus und bricht ab, sobald danach noch etwas auf die
Daten zeigt. Die Grammatikspiele der drei Bände, das französische
Wortschatzspiel mit den eigenen Themen und alle übrigen Fächer bleiben
in beiden Ausgaben gleich.

## Prüfen

```
cd tests && node alles.js
```

Die Datei sucht sich die Prüfdateien selbst zusammen und prüft die App
im Browser. `tests/oeffentlich.js` baut dabei die geschnittene Ausgabe
und prüft sie gesondert: sie muss ohne Fehler laden und darf keinen
Wortschatzeintrag mehr führen. `nachricht.json` nennt die ausgelieferte
Fassung; stimmt sie nicht mit `APPVER` überein, schlägt `tests/band.js`
fehl.
