# SPITZ Lernen — vollständige Dokumentation

Stand: 28. Dezember 2026, Fassung V190.
Diese Unterlage beschreibt die Anwendung so, dass eine aussenstehende
Person sie verstehen und neu bauen kann. Sie ersetzt die Unterlagen vom
31. Oktober 2026, die den Stand V85 beschrieben und seither überholt
sind.

---

## 1. Zweck und Rahmen

SPITZ Lernen ist ein Lern- und Übungsprogramm für die vier Kinder, die
es benutzen: Johannes (Sekundarstufe I), Valentin und Felix
(Primarstufe) sowie Ariana, eine Klassenkameradin von Felix. Es läuft
auf dem iPhone, dem iPad und im Browser am Rechner und arbeitet auch
ohne Netz weiter.

Das Programm ist Lehr- und Lernsoftware, kein Kinderspiel. Der Stoff
wird durchgehend am Lehrplan 21 ausgerichtet, damit das Niveau zur Stufe
passt. Die Marke ist SPITZ; der Name der Anwendung lautet «SPITZ
Lernen».

Der Gebrauch ist auf die Familie beschränkt.

---

## 2. Die Anwendung besteht aus einer einzigen Datei

`index.html` ist das ganze Programm: Auszeichnung, Gestaltung und
Programmtext in einer Datei, rund 24'400 Zeilen und 2.7 MB. Es gibt
keinen Bauschritt, kein Paketverzeichnis, keine Abhängigkeit zur
Laufzeit. Die Datei lässt sich mit einem Doppelklick öffnen.

Dieser Entscheid trägt den ganzen Entwurf. Er bedeutet:

* Eine Auslieferung ist das Kopieren einer Datei.
* Eine Fassung lässt sich vollständig archivieren, indem man die Datei
  aufbewahrt. Jede alte Fassung läuft weiterhin.
* Jede Funktion steht im selben Namensraum. Namen müssen darum eindeutig
  sein, und der Programmtext ist nach Themen geordnet, nicht nach
  Modulen.

Neben `index.html` liegen im Repository:

| Pfad | Inhalt |
|---|---|
| `nachricht.json` | Die Mitteilung, die beim Start erscheint, mit der Fassungsnummer |
| `worker/worker.js` | Der Vermittler, ein Cloudflare Worker |
| `tests/` | 106 Prüfdateien und der Treiber `alles.js` |
| `gen/` | Erzeugungsskripte für die verschlüsselten Datensätze |
| `nt/`, `bilder/` | Prisma-Kapitel (verschlüsselt) und die Zeichnungen dazu |
| `*.enc` | Verschlüsselte Wortschätze der Lehrmittel |
| `*_audio_manifest.json` | Zuordnung von Text zu Tondatei |
| `docs/` | Diese Unterlage und die Zeichnungen dazu |

---

## 3. Die Ablage

Die Anwendung hält keine eigene Datenbank. Sie schreibt in einen Ordner,
den sie «Ablage» nennt. Drei Wege stehen zur Wahl, und die Anwendung
wählt den ersten verfügbaren:

1. **Dropbox** (`DbxStore`): der App-Ordner
   `Apps/Lernspiel-Spitz`. Das ist der Normalfall auf dem iPhone und
   dem iPad. Die Anmeldung läuft über OAuth mit PKCE; die Seite erhält
   nur Zugriff auf ihren eigenen Ordner.
2. **Ein Ordner im Dateisystem** (`FsStore`): über die File System
   Access API, nur in Chrome am Rechner.
3. **Der Speicher des Browsers** (`IdbStore`): IndexedDB, als Rückfall.

Die Daten liegen an zwei Orten, nicht an drei: einer in Dropbox, einer
im Repository als archivierte Fassung.

### 3.1 `profiles.json`

Eine Liste von Profilen, eines je Kind.

```jsonc
{
  "id": "mu8cq6u5r90wk",          // unveränderlich
  "name": "Johannes",
  "avatar": "🐧",
  "geb": "2014-03-14",            // steuert Stufe und Wochengrenze
  "createdAt": "2026-09-19T12:16:26.909Z",
  "unlockAll": false,             // alle Schwierigkeiten frei
  "pen": true,                    // Stift erlaubt (iPhone: nie)
  "minis": false,                 // Minispiele im Durchgang
  "schule": true,                 // Stundenplan, Noten, Prüfungen frei
  "spielStufe": 4,                // Stufe der Minispiele
  "spielStufen": { "drache": 3 }, // je Minispiel
  "spielPatzer": { "drache": true },
  "kraefte": { "schild": 0, "muenzregen": 0 },
  "advent": { "2026": { "1": true } },
  "code": { "salt": "…", "hash": "…" },   // PBKDF2, schützt Noten
  "noten": [ { "id": "n1", "d": "2026-12-01", "fach": "Englisch",
               "niveau": "E", "note": 5, "gewicht": 1 } ],
  "pruefungen": [ { "id": "p1", "d": "2026-12-22", "fach": "Englisch",
                    "niveau": "E", "stoff": "Unit 3" } ],
  "stundenplan": { "erfasst": "2026-12-19T11:00:00Z",
                   "tage": [ { "tag": 1, "lektionen": [
                     { "von": "08:00", "bis": "08:45", "fach": "Englisch",
                       "niveau": "E", "zimmer": "K12",
                       "lehrperson": "Meier" } ] } ] },
  "kasse": { "offen": { "m": "2026-11", "muenzen": 16646,
                        "seit": "2026-12-19T09:36:09.945Z" },
             "monate": [ { "m": "2026-10", "muenzen": 12000 } ] },
  "gespraeche": [ { "d": "…", "t": "E: Hoi Johannes …" } ],
  "resetAt": "…"                  // alles davor zählt nicht mehr
}
```

### 3.2 `logs/*.json`

Ein Protokoll je Durchgang. Der Dateiname lautet
`yyyymmdd_Name_Spiel_hhmmss_kuerzel.json`. Die Protokolle sind die
einzige Wahrheit über das Gespielte; alles Abgeleitete wird daraus neu
gerechnet.

```jsonc
{
  "id": "mxu83fj491uch",
  "started": "2026-12-19T09:36:49.504Z",
  "game": { "id": "ow-english", "title": "Englisch: Open World 1" },
  "mode": "learn",                 // classic, timed, survival, duel, learn, …
  "difficulty": "medium",
  "players": [ {
    "id": "mu8cq6u5r90wk", "name": "Johannes",
    "score": 970, "gold": 0, "answered": 25, "correct": 25,
    "accuracy": 100, "bestStreak": 25,
    "betrug": false,               // Betrugsbefund der Münzregel
    "muenz": { "roh": 20, "spiel": 0, "aufgaben": 25, "stufe": 1.5,
               "leicht": true, "wieder": 16, "wiederSchnell": 0,
               "schnell": 0, "betrug": false, "uhr": false,
               "wochentag": 0.6, "tageszeit": 1.15, "serie": 1.1,
               "deckel": 0, "summe": 0, "strafe": 0 },
    "badgesEarned": [], "unlocked": []
  } ],
  "answers": [ {
    "player": "mu8cq6u5r90wk",
    "itemId": "x", "topic": "ow-u3",
    "lv": 3,                       // Stufe der Aufgabe, 1 bis 3
    "correct": true,
    "second": false,               // zweiter Versuch
    "joke": false,                 // Spassfrage
    "ms": 20006,                   // Zeit bis zur Antwort
    "hints": 1,                    // benutzte Hinweise
    "prompt": "…"
  } ]
}
```

`uniqLogs()` liest alle Protokolle und entfernt Doppelte über `id`.
Mehrere Geräte schreiben in denselben Ordner; dieselbe Runde kann darum
zweimal ankommen.

### 3.3 Die übrigen Dateien im App-Ordner

| Datei | Inhalt |
|---|---|
| `schluessel.json` | Der Schlüssel des Wortschatzes, im Klartext — der Ordner ist privat |
| `nt/kapitel.json`, `nt/kapitel-NN.json.enc` | Prisma: Verzeichnis und verschlüsselte Kapitel |
| `bilder/*.svg`, `bilder/_index.json` | Die Zeichnungen zu Prisma |
| `games/*.json` | Von Hand angelegte Spiele |
| `maps/*.json` | Kartenpakete für Geografie |
| `audio/` | Vorgesprochene Tondateien |
| `nt/`, `pause/`, `material/` | Stoff und Pausenbilder |

---

## 4. Der Vermittler

Ein Cloudflare Worker unter `spitz-lernen.urs-409.workers.dev`,
Quelltext in `worker/worker.js`. Er hält die Schlüssel. **Ein
API-Schlüssel darf nie im Browser liegen**; jeder Dienst läuft über
diesen Vermittler.

| Weg | Zweck |
|---|---|
| `/wortschatz` | Gibt den Schlüssel des verschlüsselten Wortschatzes heraus, gegen das Familienkennwort |
| `/stt` | Gesprochenes zu Text |
| `/ocr` | Bild zu Text, in drei Modi (siehe unten) |
| `/tts` | Text zu Gesprochenem, über ElevenLabs |
| `/frage` | Zwei Modi: die Begleiterin Luca hilft bei der Aufgabe, oder eine Frage zur App selbst wird beantwortet |
| `/agent` | Das Gespräch mit der Begleiterin |

Ein Türsteher prüft die Herkunft. Ein Aufruf ohne erlaubte Herkunft
bekommt 403, ein GET auf einen Weg, der POST erwartet, 405. Diese beiden
Antworten werden bei jeder Auslieferung nachgemessen.

### 4.1 Die fünf Modi von `/ocr`

Der Auftrag an das Modell steht **im Vermittler**, nie in der Seite. Ein
Auftrag aus dem Browser wäre ein Auftrag aus fremder Hand.

| Modus | Auftrag | Platz |
|---|---|---|
| `text` | Handschrift lesen, ohne Korrektur, ohne Erklärung | 200 Zeichen |
| `ziffern` | Einzelne Ziffern in Kästchen; der Auftrag nennt den Unterschied zwischen Eins und Sieben in Schweizer Handschrift | 200 |
| `stundenplan` | Einen Stundenplan als JSON zurückgeben, mit Tag, Zeit, Fach, Niveau, Zimmer, Lehrperson; nichts erfinden | 3000 |
| `pruefung` | Eine fotografierte Prüfung als JSON: Fach, Datum, Thema, Note, Punkte, Maximum, Prädikat, Bereiche mit Punkten, Zweifel an der Korrektur | 3000 |
| `material` | Ein Übungsblatt wörtlich abschreiben, nichts lösen, nichts erklären, Unleserliches als `[unleserlich]` | 3000 |

Der Auftrag `pruefung` verbietet ausdrücklich dreierlei: eine Note zu
rechnen, ein Prädikat wie «Erwartungen erfüllt» in eine Zahl zu
übersetzen, und einen Wert zu schätzen, der nicht auf dem Blatt steht.
Ein leeres Feld ist die richtige Antwort, ein geratenes nicht. Kapitel
9.4 nennt den Grund.

Die Liste `zweifel` nimmt nur Stellen auf, für die auf dem Blatt ein
Beleg sichtbar ist: eine als falsch markierte richtige Antwort, eine
richtige Antwort ohne Punkte, ein Bereich mit mehr Punkten als möglich,
zwei gleichwertige Antworten verschieden bewertet. Grosszügigkeit,
schlechte Handschrift und ein nicht erkennbares Zeichen begründen
keinen Eintrag; die leere Liste ist der Normalfall.

### 4.2 Die drei Modi von `/frage`

| Modus | Auftrag | Platz |
|---|---|---|
| (keiner) | `TUTOR_SYSTEM`: Hilfe zur laufenden Aufgabe, auf zwei Sätze gekürzt | 120 |
| `app` | `APP_SYSTEM`: eine Frage zur Anwendung selbst, auf höchstens vier kurze Sätze | 300 |
| `uebung` | `UEBUNG_SYSTEM`: Abfrage zur angekündigten Prüfung, ausschliesslich aus dem Stoff des Kindes | 400 |

`UEBUNG_SYSTEM` bekommt den Stoff (Thema und abgeschriebene
Arbeitsblätter) und die letzten acht Züge des Gesprächs. Er stellt eine
Frage auf einmal, gibt bei einer falschen Antwort zuerst einen Tipp und
erst nach dem zweiten Versuch die Lösung, erfindet keinen Stoff über das
Gegebene hinaus und vergleicht das Kind mit niemandem.

`APP_SYSTEM` beschreibt die Anwendung knapp und bindet die Antwort an
drei Regeln: bei Unkenntnis das Eingeständnis statt einer Erfindung,
nie eine Zusage über eine künftige Änderung, und kein erfundener Knopf,
Schirm oder Schalter. Ein Kind soll nicht auf eine Funktion warten, die
niemand gebaut hat.

---

## 5. Die Spiele

### 5.1 Ordnung der Spielliste

Zwei Tabellen ordnen jedes Spiel ein:

* `SPIEL_BEREICH` nennt die Fachrichtung: `math`, `nt`, `it`, `rz`,
  `de`, `en`, `fr`, `eigen`, `other`.
* `SPIEL_ART` nennt die Art des Lehrmittels: `lp21` (nach Lehrplan,
  Vorgabe), `lehrmittel` (ein offizielles Lehrmittel), `klasse`
  (klassenspezifisch), `pruefung` (Vorbereitung auf eine Prüfung).

Deutsch, Englisch und Französisch stehen auf der obersten Ebene;
Geografie gehört zu Raum und Zeit; Prisma bleibt ein Spiel unter Natur
und Technik, ohne Aufteilung in Biologie, Chemie und Physik.

### 5.2 Die dreiundzwanzig eingebauten Spiele

| Kennung | Fach | Art |
|---|---|---|
| `math-lp21` | Mathematik | Lehrplan |
| `lmvz-math1`, `-math2`, `-math3` | Mathematik | Lehrmittel |
| `geo-kongruenz` | Mathematik | Lehrplan |
| `nt-prisma` | Natur und Technik | Lehrmittel |
| `it-lp21`, `lmvz-conn3`, `lmvz-conn4` | Medien und Informatik | Lehrplan, Lehrmittel |
| `de-primar`, `de-verben`, `de-pruefung` | Deutsch | Lehrplan, Prüfung |
| `ds6`–`ds9` | Deutsch | Lehrmittel |
| `en-primar` | Englisch | Lehrplan |
| `ow-english`, `ow2-`, `ow3-` | Englisch | Lehrmittel |
| `fr-laute`, `fr-vocab`, `fr-gram`, `fr-pruefung`, `sprechen` | Französisch | Lehrmittel, Prüfung |
| `disdonc-7`, `-8`, `-9` | Französisch | Lehrmittel |
| `g72erde`, `g72beide` | Raum und Zeit | Prüfung, Klasse |
| `rz-erde` | Raum und Zeit | Prüfung |

### 5.3 Zwei Arten von Spiel

**Aufgabenspiele** tragen eine feste Liste von Aufgaben (`items`). Sie
kommen aus einer Datei in `games/`.

**Erzeugende Spiele** tragen `gen:{topics:[…]}` und erzeugen jede
Aufgabe neu. Das ist die Regel für alles, was selbst geschrieben wurde.
Ein Thema sieht so aus:

```js
dptopic('d2-gross', 2, 1,
 ['Nomen gross schreiben','Capitalising nouns','Majuscule aux noms'],
 ['Nomen schreibt man gross. …' + lpq('D.4.F.1.a'), '…', '…'],
 ['nomen','gross'],
 lv => { … return steps(choiceItem(frage, richtig, falsch), [hinweis, loesung]); });
```

Die Felder: Kennung, Schuljahr, Schwierigkeit, drei Namen (de, en, fr),
drei Erklärungen, Fachbegriffe fürs Glossar, und eine Funktion, die aus
der Stufe `lv` (1 bis 3) eine Aufgabe baut.

`lpq('D.4.F.1.a')` hängt den Lehrplan-Code an. **Ein Code steht nur
dort, wo sein Wortlaut belegt ist.** Fehlt der Beleg, nennt die
Erklärung den Zyklus statt einer Nummer. Bei Englisch steht gar keine
Nummer: die Grundfassung der D-EDK führt Englisch als zweite
Fremdsprache und nummeriert FS2E, der Kanton St. Gallen unterrichtet es
als erste; die kantonale Nummerierung ist nicht belegt. Jedes englische
Thema nennt darum seinen Kompetenzbereich im Wortlaut.

### 5.4 Die Themenzahlen

| Tabelle | Themen |
|---|---|
| `MT` (Mathematik, Jahre 1–9) | 201 |
| `DPT` (Deutsch Primarschule, Jahre 1–6) | 40 |
| `ENT` (Englisch Primarschule, Vorstufe und 3–6) | 46 |
| `NTT` (Prisma, 21 Kapitel) | 166 Blätter, 1428 Aufgaben |
| `RZT` (Die Erde, Gestalt und Orientierung) | 14 |

### 5.5 Das Gewicht eines Themas

Ein Thema darf `gewicht` tragen, eine ganze Zahl von 1 bis 5. Der
Vorrat eines Durchgangs nimmt es dann entsprechend oft auf, und das Kind
bekommt es entsprechend häufiger. Ohne Angabe gilt 1. So richtet sich
ein Durchgang auf die Lücken, ohne dass der übrige Stoff wegfällt.
Zuständig ist `startRun`; sie liest `mtopic(id).gewicht` und begrenzt
den Wert auf 1 bis 5. Die Beherrschung wird weiterhin je Thema
verbucht, nicht je Platz im Vorrat: `genItem` setzt `it.id = tp.id`.

### 5.6 Die Erde: Gestalt und Orientierung (`rz-erde`)

Das Spiel gehört zur Prüfung von Johannes vom 8. Januar 2027 und bildet
die zehn Lernziele der Arbeitsblätter 6 bis 9 ab. Die Arbeitsblätter
sind um eins verschoben benannt: `AB_7.pdf` ist Blatt 6, `AB_10.pdf`
ist Blatt 9.

**Die vierzehn Themen.** Zehn tragen `lz` mit der Nummer ihres
Lernziels, vier nicht.

| Kennung | Lernziel | Inhalt |
|---|---|---|
| `rz-gradnetz` | 1 | Verlauf, Richtung, Länge, Abstände und Anzahl von Breitenkreisen und Meridianen |
| `rz-koord-lesen` | 2 | Koordinaten eines markierten Ortes ablesen (Stufe 1–2 Welt, 3–4 Europa, 5 Schweiz) |
| `rz-koord-finden` | 3 | Den Ort zu gegebenen Koordinaten finden (ab Stufe 3 auf der Europakarte) |
| `rz-tagnacht` | 4 | Rotation, beleuchtete Hälfte, scheinbarer Sonnenlauf |
| `rz-zeitzonen` | 5 | 15 Grad je Stunde, 24 Zonen, MEZ als UTC +1 |
| `rz-zeitversch` | 6 | Zeitverschiebung rechnen, über Mitternacht hinaus |
| `rz-flugdauer` | 7 | Wirkliche Flugdauer aus zwei Ortszeiten |
| `rz-bewegungen` | 8 | Rotation und Revolution, Schaltjahr, Neigung |
| `rz-jahreszeiten` | 9 | Geneigte Achse, Südhalbkugel, senkrechte Achse |
| `rz-taglaenge` | 10 | Tag- und Nachtlängen nach Breite und Datum |
| `rz-wendekreise` | — | Wendekreise, Zenitstand, Polartag und Polarnacht (vom Blatt 9, nicht auf der Prüfungsliste) |
| `rz-karten` | — | Karte und Verzerrung, Flächentreue, Genauigkeit |
| `rz-allgemein` | — | Geografisches Allgemeinwissen aus den Kartenpaketen |
| `rz-repetition` | — | Die Grundlagen der früheren Teile |

**Die fünf Stufen.** Stufe 1 und 2 fragen die Begriffe ab, mit zwei oder
drei Möglichkeiten. Stufe 3 und 4 rechnen mit frischen Zahlen, meist als
Eingabe statt als Auswahl. Stufe 5 verlangt die Wahl zwischen einer
vollständigen und einer knapp danebenliegenden Erklärung, und auf der
Karte die engste Schranke.

**Die Repetition.** `rztopic` legt eine Hülle um die Aufgabenfunktion:
mit der Wahrscheinlichkeit `RZ_REPETITION` (0.10) kommt die Aufgabe aus
`RZ_REP_G` statt aus dem Thema. Themen mit `keineRep` sind ausgenommen,
darunter die Repetition selbst. Gemessen über 6000 Aufgaben liegt der
Anteil bei rund einem Zehntel.

Der Stoff der früheren Teile (Blätter 1 bis 5, Teil 1 bis 3) liegt nicht
vor. Gesucht wurde an vier Stellen: im Index `Repository\_Scripts\index
\ablage_index.csv`, im Arbeitsbaum, in `_Archive` und `_Inbox` und in
Outlook. **Die Repetition enthält darum das, was die Blätter 6 bis 9
ausdrücklich voraussetzen** — Gestalt der Erde, Pole, Äquator,
Halbkugeln, Himmelsrichtungen — und nicht den belegten Stoff der
früheren Prüfung. Kommen die Blätter nach, tritt ihr Stoff an diese
Stelle.

**Das Gewicht.** `RZ_GEWICHT` hebt sieben Themen an: Koordinaten
ablesen, Zeitzonen und Wendekreise auf 3, Koordinaten finden,
Zeitverschiebung, Flugdauer und Taglängen auf 2. Die Zahlen kommen aus
den Arbeitsblättern: keine einzige Koordinate auf Blatt 6 ist mit
Himmelsrichtung geschrieben, die Zeitzonen der USA standen zuerst mit 6
und dann mit «4 für das Festland» da, die Fragen 5 und 6 zu Wendekreisen
und Polarkreis blieben leer, und die Begründung unter den Sätzen zur
Taglänge trägt nicht.

### 5.7 Die Rechnung auf der Karte

Die Aufgaben zu den Koordinaten laufen auf den echten Kartenpaketen,
nicht auf einer Ersatzliste. Dafür muss die App aus einem Punkt auf der
Karte die Koordinaten rechnen können und umgekehrt.

**Die Weltkarte ist eine Equal-Earth-Projektion.** Gemessen wurde das:
dreissig Hauptstädte mit bekannten Koordinaten wurden gegen ihren
gespeicherten Punkt in `world.json` ausgeglichen, einmal je Projektion.
Grösster Rest, in Pixeln:

| Projektion | grösster Rest |
|---|---|
| Equal Earth | **0.18** |
| Robinson | 10 |
| Plattkarte | 13 |
| Winkel Tripel | 18 |
| Miller | 29 |
| Mercator | 42 |

Die Ausgleichung ergibt Massstab 183.73150, Nullpunkt (497.69055 /
244.63549). Die Umkehrung läuft über ein Newton-Verfahren und
reproduziert alle dreissig Städte besser als 0.07 Grad; die
Rundrechnung über ein Gitter von −80 bis 80 Grad Breite schliesst auf
8.5·10⁻¹⁴ Grad. Zuständig sind `eqeXY`, `eqeLL`, `eqeTh` und
`eqeNenner`, die Konstanten stehen in `EQE`.

**Die Schweizkarte ist in Breite und Länge linear.** Zwölf Städte des
Pakets mit bekannten Koordinaten (Zürich, Genf, Basel, Bern, St. Gallen,
Lugano, Chur, Lausanne, Schaffhausen, Sion, Bellinzona, Luzern) ergeben
205.7024 Pixel je Grad Länge und 300.3603 je Grad Breite, grösster Rest
3.5 Pixel, also rund eine Bogenminute. Die Konstanten stehen in `CHK`.
`chKal` prüft sie bei der ersten Benutzung gegen die gespeicherten
Punkte von Zürich und Genf: weicht einer um mehr als 8 Pixel ab, fällt
die Rechnung aus, statt falsch zu antworten.

Mit sechs Parametern statt vier, also mit Drehung und Scherung, bleibt
der Rest bei 3.9 Pixel über 22 Städte. Der Rest kommt daher nicht aus
der Projektion, sondern aus der Setzgenauigkeit der Punkte selbst.

**Die Europakarte ist eine flächentreue Lambert-Azimutalprojektion.**
Bestimmt aus 49 Städten von Reykjavík bis Jekaterinburg und von Rabat
bis Helsinki: Zentrum 52.043493° N / 11.988997° E, Massstab 1239.64628,
Nullpunkt (414.99733 / 439.53351). Grösster Rest 1.07 Pixel, Mittel
0.36; ein Pixel sind in der Mitte 0.04622 Grad, der grösste Rest also
rund drei Bogenminuten. Die Konstanten stehen in `EUK`, die Probe in
`euKal` gegen Bern und Athen. Zum Vergleich, jeweils grösster Rest über
dieselben Stützpunkte: Albers-Kegel 5.8 Pixel, Lambert-Kegel 7.0,
Plattkarte 171.

| Karte | Projektion | grösster Rest | Grad |
|---|---|---|---|
| `world` | Equal Earth | 0.18 px | 0.07° (≈ 4′) |
| `europe` | Lambert azimutal flächentreu | 1.07 px | 0.05° (≈ 3′) |
| `ch` | linear in Breite und Länge | 3.9 px | 0.012° (≈ 1′) |

`kartenRechnet(P)` sagt, ob eine Karte überhaupt rechnet.

`kartenOrt(P,x,y)` und `ortKarte(P,lat,lon)` wählen nach `P.id` das
Verfahren. `kartenGenau(P)` gibt die gemessene Genauigkeit in Grad
zurück; sie begrenzt, wie fein eine Frage sein darf.

**Das Gradnetz.** `mapView(P,{gitter:true})` zeichnet es für den
sichtbaren Ausschnitt und beim Zoomen neu. Der Linienabstand steht nicht
fest, sondern kommt aus `gitterSchritt(spanne, feinst)`: aus der Leiter
30°, 15°, 10°, 5°, 2°, 1°, 30′, 10′, 5′, 1′ wird der grösste Wert
genommen, bei dem noch mindestens acht Linien im Bild liegen. `feinst`
deckelt die Leiter auf das Vierfache des gemessenen Restfehlers der
Karte, damit das Netz keine Genauigkeit vorgibt, die die Daten nicht
hergeben. `gitterBereich(P,vb)` bestimmt den sichtbaren Bereich in Grad
über ein 7×7-Raster des Rechtecks, weil die Ränder einer gebogenen
Projektion nicht an den Ecken am weitesten aussen liegen.
`randSchnitt` setzt die Beschriftung an den linken Rand (Breitengrade)
und an den oberen (Längengrade); unten liegt die Quellenangabe über dem
Bild. Die Zahlen führen Bogenminuten, sobald der Abstand unter einem
Grad liegt. Beschriftet wird nicht jede Linie, sondern nur so dicht,
dass die Zahlen einander nicht berühren: gemessen wird der Abstand in
Bildschirmpunkten, damit es in jeder Zoomstufe stimmt. Am rechten Rand
bleiben 58 Punkte für die Knöpfe frei, und die Schriftgrösse steht als
Attribut an jedem Zeichen — eine CSS-Regel würde das Attribut
überstimmen und die Beschriftung beim Zoomen mitvergrössern. Äquator und Nullmeridian tragen `.wichtig`, Wendekreise und
Polarkreise `.sonder`. `gitterPfad` folgt der Projektion, darum sind die
Meridiane der Weltkarte gebogen.

Bis V186 stand der Abstand fest auf 15 Grad, für jede Karte gleich.
Über der Schweiz lag damit keine einzige Linie im Bild: die 39
gezeichneten Linien und 35 Beschriftungen lagen sämtlich ausserhalb des
Ausschnitts, weil `chXY` keine Bereichsgrenze kennt.

**Die Schreibweise.** `ortText(lat,lon,minuten)` schreibt zuerst die
Breite, dann die Länge, beide mit Himmelsrichtung: `47° 24′ N / 9° 24′
E`. Zahl und Zeichen hängen an einem festen Leerzeichen. `gradLesen(txt,
achse)` liest eine Eingabe und meldet `{fehler:'richtung'}`, wenn N, S,
E oder W fehlt oder nicht zur Achse passt, und `{fehler:'bereich'}` bei
einer Breite über 90 oder einer Länge über 180.

### 5.8 Was die App über Karten erklärt

Das Thema `rz-karten` erklärt die Grenzen der Karte, statt sie zu
verschweigen: dass eine Kugel sich nicht ohne Verzerrung auf ein Blatt
bringen lässt, dass diese Weltkarte flächentreu ist und dafür gebogene
Meridiane hat, dass eine Mercatorkarte Grönland so gross zeichnet wie
Afrika, obwohl Afrika rund vierzehnmal grösser ist, und wie genau die
Koordinaten in dieser App sind. Die Erklärung zu `rz-taglaenge` nennt,
dass die Zahlen ohne Lichtbrechung gerechnet sind, die den Tag um rund
sieben Minuten verlängert. Die Erklärung zu `rz-zeitzonen` nennt, dass
überall die Zonenzeit ohne Sommerzeit gilt.

---

## 6. Die Aufgabentypen

Ein Element (`item`) trägt immer `type`, `prompt` und die Lösung. Der
Zeichner `renderQuestion(R,Q)` kennt diese Typen:

| Typ | Antwort |
|---|---|
| `single` | Eine aus mehreren Möglichkeiten; die Lösung steht immer an Stelle 0 und wird beim Zeichnen gemischt |
| `multi` | Mehrere richtige |
| `input` | Getippter Text, mit `accept` für zulässige Fassungen |
| `num` | Eine Zahl, auch komplex (`{re,im}`) |
| `order` | Eine Reihenfolge |
| `pairs` | Zuordnung zweier Listen |
| `spot` | Ein Punkt in einem Bild, mit Radius |
| `map` | Ein Ort auf einer Karte; mit `task:'koord'` eine Stelle zu gegebener Breite und Länge, geprüft über den Abstand `tol` in Grad statt über ein Zielobjekt |
| `speak` | Gesprochene Antwort, über `/stt` geprüft |
| `dialog` | Gespräch mit der Begleiterin |
| `handwrite` | Von Hand geschrieben, über `/ocr` gelesen |
| `stellen`, `kopf`, `expr`, `grid`, `numline`, `clockset`, `shade`, `coord`, `tafel`, `malblock`, `build`, `construct`, `tapfig`, `coins`, `audio` | Fachspezifische Eingaben für Mathematik, Sprache und Musik |

Gemeinsame Felder: `satz` (ein Beispielsatz über der Frage), `sound`
plus `spr` (gesprochener Text und Sprache), `soundPre` und `autoSound`
(zuerst hören, dann sehen), `steps` (Lösungsweg; alle bis auf den
letzten sind Hinweise), `difficulty`, `topic`.

Eine Aufgabe vom Typ `input` darf `pruefe(v)` mitbringen und die Prüfung
damit selbst übernehmen. Die Liste `accept` trifft nur, was als
Zeichenkette gleich ist; eine Koordinate hat viele richtige
Schreibweisen und eine Schranke statt eines genauen Werts. Steht
`pruefe`, entscheidet allein diese Funktion.

---

## 7. Der Ablauf eines Durchgangs

```
viewGames(p) → viewSetup() → startRun(o)
                                 ↓
                         nextQuestion(R) → renderQuestion(R,Q)
                                 ↓               ↓ Antwort
                            submit(given, ok) → R.answers.push(…)
                                 ↓
                            endRun(R) → Protokoll schreiben
                                 ↓
                            applyLog(state, l) → Punkte, Boxen, Abzeichen
```

`startRun({players, game, mode, diff, adaptive, topics})` baut den
Vorrat. Bei einem erzeugenden Spiel ist jeder Eintrag ein Platzhalter,
der beim Ziehen zur Aufgabe wird; `genItem(tp, lv)` ruft die Funktion
des Themas und versucht es bis zu sechsmal, falls sie einmal scheitert.

Die Zielzahl hängt am Modus: 25 Aufgaben im klassischen Lauf, 26 im
Duell, 12 beim Lernen, 3 beim Sprechen, unbegrenzt gegen die Uhr.

### 7.1 Lernstand

`applyLog` führt je Spiel und Aufgabe eine Leitner-Box von 0 bis 5. Eine
richtige Antwort im ersten Versuch hebt sie um eins, eine falsche senkt
sie um zwei. Ab Box 3 gilt eine Aufgabe als sitzend; `masteryPct`
rechnet daraus den Anteil für die Spielliste.

---

## 8. Die Goldmünzen

Die Münzen sind Taschengeld, nicht Bildschirmzeit. Sie werden am ersten
Tag jedes Monats abgerechnet.

### 8.1 Die Rechnung je Durchgang

`muenzenFuerLauf(R, p, i)` liefert ein Bild, das dem Kind gezeigt wird.
Unsichtbare Regeln fühlen sich willkürlich an; darum ist die ganze
Rechnung lesbar.

| Grösse | Wert | Bedeutung |
|---|---|---|
| `MUENZ_VERSUCH` | 2 | für jede beantwortete Aufgabe |
| `MUENZ_TREFFER` | 3 | zusätzlich für jede richtige |
| `MUENZ_STUFE` | 0.6 / 1.0 / 1.5 | Faktor je Stufe |
| `MUENZ_ZU_LEICHT` | 0.92 | Trefferquote, ab der die Stufe zu leicht ist |
| `MUENZ_LEICHT_FAKTOR` | 0.3 | Faktor für eine zu leichte Stufe |
| `MUENZ_HILFE` | 0.5 | Faktor, wenn ein Hinweis benutzt wurde |
| `MUENZ_WIEDER` | 4 | ab dem vierten Mal in 7 Tagen zählt dieselbe Aufgabe nicht |
| `MUENZ_WIEDER_SCHNELL` | 2500 ms | so rasch beantwortet, gilt eine bekannte Aufgabe als auswendig |
| `MUENZ_ZU_SCHNELL` | 800 ms | darunter ist eine richtige Antwort nicht gerechnet |
| `MUENZ_SERIE_JE_TAG` | 0.1 (max 1.5) | Zuschlag je Tag in Folge |
| Wochentag | 1.0 / 0.6 | Werktag gegen Wochenende |
| Tageszeit | 1.15 / 1.0 / 0.8 / 0.5 | vor 16 / 18 / 20 Uhr / danach |
| `MUENZ_TAG_ANTEIL` | 0.25 | Tagesdeckel: ein Viertel der Wochengrenze |
| `MUENZ_STRAFE` | 500 | zweiter Betrugsbefund in einer Woche |

Summe = Rohwert × Wochentag × Tageszeit × Serie + Minispielpunkte,
gedeckelt auf den Tagesrest.

### 8.2 Der Betrugsbefund

```js
bild.betrug = (bild.schnell + bild.wiederSchnell) > a.length/2;
```

Eine Wiederholung allein ist **kein** Betrug, sondern ein erschöpfter
Vorrat: ein Thema hat endlich viele Aufgaben. Gezählt wird nur, was nach
Abkürzung aussieht — eine Antwort unter 800 ms, oder eine schon viermal
gestellte Aufgabe, die in weniger als 2500 ms richtig beantwortet wird.

Diese Regel wurde am 19. Dezember 2026 korrigiert. Vorher zählte
`wieder + schnell`, und ein Kind, das eine Unit siebenmal an einem
Morgen übte, verlor 500 Münzen, obwohl es 25 von 25 Aufgaben richtig
löste, auf der schwersten Stufe, mit keiner Antwort unter 5 Sekunden.

### 8.3 Die Kasse

Die Wochengrenze folgt dem Alter: ein Franken je Lebensjahr und Woche
(`kasseGrenzeFr`). 1000 Münzen sind ein Franken (`MUENZ_PRO_FRANKEN`).
Die Monatsgrenze ist das Vierfache.

`kasseStand(p)` rechnet `verdient` aus der Summe aller `gold` in den
Protokollen, zieht `bezahlt` ab und schlägt den Rest als Abrechnung vor.
`tools/abrechnung.js` macht dasselbe ausserhalb der Anwendung und
erzeugt den Text der Monatsmail.

---

## 9. Schule: Stundenplan, Noten, Prüfungen

Der ganze Bereich hängt an einem Schalter je Profil (`p.schule`) und am
Code des Kindes. Ein Profil, das schon Noten trägt, behält sie auch ohne
Schalter.

### 9.1 Der Stundenplan

Das Kind fotografiert den Plan. Das Bild wird auf 1600 Pixel längste
Kante gebracht und als PNG an `/ocr` im Modus `stundenplan` geschickt.
`planAusText(txt)` prüft die Antwort, bevor sie ein Plan wird:

* Ein Codezaun und Text um die Antwort herum werden entfernt.
* Ein Tag ausserhalb von 1 bis 7 fällt heraus.
* Eine Lektion ohne Fach fällt heraus.
* Eine Uhrzeit wird auf `HH:MM` normiert oder verworfen.
* Ein Niveau ausserhalb von G, M, E fällt heraus.

Das Ergebnis erscheint als bearbeitbare Wochenansicht. **Gesichert wird
erst auf ausdrücklichen Befehl**; eine Erkennung wird nie blind
übernommen.

### 9.1a Lektionen ohne Fach

Die Pläne der Stadt St. Gallen schreiben für den Unterricht der ganzen
Klasse «alle» und nennen dort kein Fach. Bei Valentin betrifft das 17
von 27 Lektionen, bei Felix 14 von 24; die Kernfächer Mathematik,
Deutsch und NMG stecken samt und sonders darin und lassen sich aus dem
Blatt nicht herauslesen.

`KEIN_FACH` führt die Wörter, die auf einem Plan stehen, aber kein Fach
benennen; `istFach` prüft dagegen, und `planFaecher` lässt sie aus. Die
Lektionen selbst bleiben im Wochenplan stehen, wie sie auf dem Blatt
stehen. Die Liste wird von Hand gepflegt und enthält zurzeit nur
«alle». «Schule» und «Wald» auf den Grundstufenplänen sind derselbe
Fall und kommen erst auf Weisung hinzu.

### 9.2 Die Niveaus

Die Oberstufe im Kanton St. Gallen führt Niveaufächer in drei
Anforderungsstufen: G für die Grundanforderungen, M für die mittleren,
E für die erhöhten. An der Flade ist Englisch das einzige Niveaufach.

**Eine Umrechnung zwischen den Niveaus gibt es nicht.** Das Zeugnis
weist das Niveau neben dem Fach aus; das Reglement über Beurteilung,
Promotion und Übertritt vom 19. Juni 2019 nennt in Art. 9 Abs. 3 die
unterschiedlichen Leistungsanforderungen als etwas, das im Zeugnis
ausgewiesen wird, und in Art. 19 den Leistungsstand im Fach als
Grundlage für einen Wechsel der Niveaugruppe — ohne Notenschwelle und
ohne Umrechnung.

Die Anwendung hält sich daran: `notenNachFach` gruppiert nach Fach
**und** Niveau. Englisch (E) und Englisch (G) sind zwei Gruppen mit zwei
Schnitten.

### 9.3 Noten und Prüfungen

Eine Note trägt Datum, Fach, Niveau, Note (1 bis 6 in Viertelschritten)
und Gewicht (0.25 bis 3). Die Fächerliste kommt aus dem eigenen
Stundenplan; ohne Plan dient `NOTE_FAECHER` als Rückfall.

Ein Eintrag trägt `note` (1 bis 6), `stufe` (eine der vier
Erwartungsstufen) oder beides; eines von beiden muss vorliegen. Eine
fotografierte Prüfung (`quelle:'foto'`) trägt zusätzlich `thema`,
`praedikat` (der Wortlaut des Blattes), `punkte`, `maximum` und
`auswertung` — die Bereiche des Blattes mit ihren Punkten.

Ein Eintrag ohne Note zählt im Schnitt nicht mit (`notenSchnitt`
überspringt ihn, `notenMitNote` zählt die übrigen). Als Null gerechnet
würde ein Prädikat den Schnitt verfälschen.

Eine Prüfung trägt Datum, Fach, Niveau und Stoff. Drei Tage davor
erscheint sie rot. Dazu kommen `stoffText` (bis 6000 Zeichen
abgeschriebenes Übungsmaterial) und `angebote` — die letzten zwölf
Angebote zur Vorbereitung mit Datum und Antwort.

### 9.4 Die Prüfung als Foto, ab zehn Jahren

Ab `PRUEF_ALTER` = 10 steht im Notenschirm der Weg über das Foto. Von
Hand bleibt möglich.

**Zwei Skalen, nie ineinander umgerechnet.** Eine Leistung wird in der
Schweiz auf zwei Arten festgehalten: mit einer Note von 1 bis 6 oder mit
einer Erwartungsstufe. Die Anwendung kennt beide, speichert jede in
ihrer eigenen Form und rechnet nie die eine in die andere um. Ein
Eintrag trägt eine Note, eine Stufe oder beides, wenn beides auf dem
Blatt steht.

Die vier Stufen stehen in `ERWARTUNG` mit einer Rangfolge von 4 bis 1:
übertroffen, erfüllt, teilweise erfüllt, nicht erfüllt.
`stufeAusText` liest aus dem Wortlaut des Blattes, welche der vier
gemeint ist — «Lernziele übertroffen», «in besonderem Masse erfüllt» und
«Erwartungen übertroffen» benennen dieselbe Stufe. Ein Wortlaut ohne
Bezug auf Lernziele, Erwartungen, Anforderungen oder Kompetenzen ergibt
keine Stufe und bleibt blosser Text.

Der Verzicht auf die Umrechnung hat zwei Gründe. Erstens widersprechen
sich die verbreiteten Tabellen: eine im Netz geläufige Übersicht setzt
«erfüllt die Erwartungen» auf die Noten 4.5 bis 5 und «teilweise» auf
die 4, während die kantonalen Reglemente «Lernziele erreicht» bei der 4
führen — Zug: «4: Lernziele genügend erreicht, Noten ≥ 4 bedeuten:
Lernziele erreicht»; Zürich: «4 genügend: die wesentlichen Lernziele
sind erreicht, 3 ungenügend: nur teilweise erreicht». Die Übersicht
liegt damit rund eine ganze Note zu hoch. Zweitens führen Luzern und
Schwyz die vierstufige Skala für das Lern-, Arbeits- und Sozialverhalten
und für die überfachlichen Kompetenzen, nicht als Ersatz der Fachnote.
Zwei Skalen, die verschiedene Dinge messen, lassen sich nicht
ineinander überführen.

Daraus folgt die Darstellung: der Schnitt wird nur aus den Noten
gebildet (`notenSchnitt`, `notenMitNote`), die Stufen werden gezählt
und nach Rang aufgeführt (`stufenZaehlen`, `notenMitStufe`). Ein
gemeinsamer Wert wäre eine Erfindung; die Stufen sind eine Rangfolge,
keine Zahlen. Beide Masse stehen nebeneinander, im Kopf des Schirms und
je Fach.

Eine Note entsteht auf genau zwei Wegen: sie steht auf dem Blatt, oder
das Kind lässt sie aus Punkten und dem üblichen Schlüssel rechnen
(`notenSchluessel`: 1 + 5 · Punkte / Maximum, auf Viertel gerundet).
Der Schlüssel wird angeboten, nie angewandt — manche Lehrpersonen
rechnen anders, und eine erfundene Note im Notenblatt eines Kindes wäre
schlimmer als ein leeres Feld. Gesichert wird erst auf ausdrücklichen
Befehl; bis dahin ist jedes Feld der Maske änderbar. Ohne Note und ohne
Stufe sichert die Maske nicht.

### 9.5 Das Nachrechnen der Korrektur

Lehrpersonen verrechnen sich, und ein gefundener Fehler hebt die Note.
Zwei Arten von Befund werden darum streng getrennt.

**Eine Rechnung ist sicher.** `pruefRechnung` prüft in der Seite, ohne
Modell: ob ein Bereich mehr Punkte trägt als möglich, ob die Maxima der
Bereiche die Gesamtpunktzahl ergeben, ob die erreichten Punkte der
Bereiche die Gesamtpunktzahl ergeben. Eine Summe wird nur gebildet, wenn
mindestens zwei Bereiche vorliegen und bei keinem eine Punktzahl fehlt.
Das Ergebnis stimmt oder stimmt nicht, und das Kind geht damit zur
Lehrperson.

**Eine Bewertung ist es nicht.** Die Liste `zweifel` aus dem Vermittler
erscheint unter «Zum Nachfragen», mit dem Hinweis, dass die Anwendung
nur das Foto sieht und die Aufgabe nicht kennt wie die Lehrperson. Das
Kind fragt nach, statt die Note selbst zu ändern.

### 9.6 Die Vorbereitung auf eine angekündigte Prüfung

`viewVorbereitung` nimmt das Thema und Fotos der Arbeitsblätter
(`/ocr` im Modus `material`, bis `MATERIAL_MAX` = 6000 Zeichen je
Prüfung) und übt daran im Gespräch, getippt oder gesprochen
(`hoerFrei` für die Stimme, `sndBtn` für das Vorlesen). Ohne Thema und
ohne Material beginnt kein Gespräch.

Die Vorbereitung bringt keine Goldmünzen. Ein Durchgang zählt in die
Münzrechnung, und ein Gespräch mit frei erzeugten Fragen lässt sich
nicht prüfen wie eine Aufgabe aus den Tabellen. Die Vorbereitung bringt
die Note, nicht die Münze.

### 9.7 Das Dranbleiben

Ein abgelehntes Angebot kommt wieder, aber mit Abstand: nicht in
derselben Sitzung, dann nach einem Tag, dann nach zwei
(`ANGEBOT_ABSTAND = [0, 1, 2]`). Nach `ANGEBOT_MAX` = 3 Absagen schweigt
die Anwendung bis zum Vortag. Ein zugesagtes Angebot kommt nicht wieder.

Der Ton bleibt konkret und wird mit jeder Absage knapper statt
eindringlicher. Eine Anwendung, die nachbohrt, erzeugt Ausweichen statt
Üben.

Die Eskalation liegt nicht bei der Anwendung. `adminAngebote` zeigt in
der Verwaltung, welches Kind welches Angebot wie oft abgelehnt hat, vor
welcher Prüfung und ob Material vorliegt. Das Nachfassen bleibt bei den
Eltern.

---

## 10. Der Coach

Der Coach liest die Protokolle und sagt, was als Nächstes zu üben ist.
Er ist der jüngste Teil der Anwendung und der Grund für diese Fassung.

### 10.1 Die Quellen

| Quelle | Beitrag |
|---|---|
| `uniqLogs()` | Jede Antwort mit Thema, Stufe, richtig, Dauer, Hilfe |
| `p.geb` | Die erwartete Stufe des Kindes |
| `p.stundenplan` | Welche Fächer überhaupt zählen |
| `p.pruefungen` | Was zuerst drankommt |
| `p.noten` mit `quelle:'foto'` | Die Bereiche geschriebener Prüfungen, in denen Punkte fehlten |

Eine Prüfung, die als Ganzes auf «teilweise erfüllt» oder «nicht
erfüllt» steht, wird ebenfalls ein Befund, gelesen in ihrer eigenen
Skala und ohne Umweg über eine Note.

Ein Befund aus einer geschriebenen Prüfung (`coachPruefBefunde`) steht
im Schirm über den Übungsbefunden und bleibt `COACH_PRUEF_TAGE` = 60
Tage stehen. Eine Prüfung sagt mehr über das Können als eine
Übungsrunde, bei der ein Kind raten, abbrechen oder mehrmals dasselbe
ziehen kann. Dieselbe Stelle in zwei Prüfungen zählt einmal, die jüngere
gilt.

Gezählt werden nur Antworten der letzten `COACH_FENSTER` = 60 Tage.
Spassfragen und zweite Versuche zählen nicht: die einen sind keine
Leistung, die anderen hängen am ersten Versuch.

### 10.2 Die Befunde

Je Spiel und Thema wird die Quote `richtig / beantwortet` gebildet, dazu
die mittlere Stufe, die mittlere Zeit und der Verlauf über die beiden
Hälften des Fensters.

| Befund | Bedingung |
|---|---|
| `duenn` | weniger als 6 Antworten — **kein Urteil** |
| `schwach` | Quote unter 0.60 |
| `wackelig` | Quote unter 0.80 |
| `sitzt` | Quote ab 0.90 bei mindestens 10 Antworten |
| `verfallen` | sitzt, aber die letzte Übung liegt über 21 Tage zurück |
| `zuleicht` | Quote ab 0.92 auf einer Stufe unter der eigenen |

### 10.3 Die Rangfolge

1. Eine Prüfung im selben Fach innert 7 Tagen — schlägt alles.
2. Das Schwache, das Schwächste zuerst.
3. Das Verfallene, das Älteste zuerst.
4. Das zu leicht Gewählte.

Höchstens fünf Vorschläge, höchstens zwei aus demselben Fach. Jeder
Vorschlag trägt den Satz, aus dem er folgt, mit den Zahlen darin, und
einen Knopf, der genau dieses Thema startet.

### 10.4 Die Grenzen des Coachs

* Kein Urteil über das Kind, nur über ein Thema. «Die Bruchrechnung
  sitzt noch nicht» statt «du kannst keine Brüche».
* Kein Schnitt über zwei Niveaus hinweg.
* Keine Aussage aus dünnen Daten. Themen unter der Mindestzahl stehen
  unter «Dafür reichen die Daten noch nicht» — ausdrücklich, damit sie
  nicht als Schwäche gelten, bevor sie geübt sind.
* Kein Lob ohne Zahl dahinter. Ein sitzendes Thema steht mit seiner Quote da.
* Kein Wochenplan ohne Termin. Ohne eine Prüfung in Reichweite wäre er
  eine Erfindung.

---

## 11. Fragen, Vorschläge und Meldungen

Drei Wege, auf denen ein Kind zu Wort kommt, auf einem Schirm
(`viewFragen`).

### 11.1 Die Frage zur App

Getippt oder gesprochen; das Sprechen läuft über `hoerFrei` und `/stt`.
Die Frage geht an `/frage` im Modus `app`. Mit ihr gehen genau vier
Angaben: die Frage, der Name des Schirms, das Alter des Kindes und die
Sprache. **Keine Protokolle, keine Noten, kein Name.** Die Prüfdatei
`fragen.js` hält die Liste dieser Felder fest; ein fünftes Feld fällt
auf.

Die Antwort ist Text zum Lesen und, über den Lautsprecherknopf, zum
Hören. Nichts darin wird ausgeführt, gespeichert oder zu einer
Einstellung.

### 11.2 Der Vorschlag

Das Kind schreibt, was ihm fehlt. Der Vorschlag landet im Profil
(`p.vorschlaege`) mit Datum und dem Schirm, auf dem er entstand. **Er
geht an keinen Dienst.** Ein Vorschlag darf nicht unbemerkt zu einer
Änderung werden; er landet in der Verwaltung, wo ein Erwachsener ihn
liest.

### 11.3 Die Fehlermeldung mit Bild

Eine Seite kann sich nicht selbst fotografieren: `getDisplayMedia` gibt
es auf dem iPhone nicht, und eine fremde Zeichenbibliothek widerspricht
dem Aufbau aus einer einzigen Datei. Das Kind macht darum ein
Bildschirmfoto mit den Tasten des Geräts und wählt es hier aus. Eine
Anleitung in drei Schritten steht daneben.

Das Bild wird auf 1200 Pixel längste Kante verkleinert und als JPEG mit
Güte 0.6 abgelegt; über 400'000 Zeichen wird es verworfen, mit dem
Hinweis, ein Bildschirmfoto statt eines Fotos zu nehmen.

Die Meldung geht als eigene Datei nach `meldungen/<id>.json` in die
Ablage und trägt automatisch mit: Fassung, Schirm, Name des Kindes,
Datum, Gerätekennung, Fenstergrösse und Sprache. **Bild und Text gehen
an keinen Dienst** — ein Bildschirmfoto kann alles Mögliche zeigen.

### 11.4 Die Sammelstelle

`adminMeldungen(body)` hängt unter den Spielern in der Verwaltung und
zeigt beides: die Vorschläge aus allen Profilen und die Meldungen aus
der Ablage, je mit Kind, Datum, Schirm und Fassung, das Bild
eingebettet, und einem Knopf zum Löschen.

---

### 11.5 Der Akzent in zwei Schreibweisen

Ein Akzent erreicht das Eingabefeld auf zwei Wegen. Die Akzenttastatur
der Anwendung (`ACC`) setzt das fertige Zeichen «ê» (U+00EA, ein
Zeichen). Die Tastatur von iOS und die Tottaste eines Rechners setzen
beim langen Drücken «e» und darauf ein verbindendes Dach (U+0065
U+0302, zwei Zeichen). Auf dem Schirm sehen beide gleich aus, als
Zeichenketten sind sie verschieden.

Johannes meldete das am 19. Dezember 2026 mit den Worten «Es liest das
Dach nicht»: er hatte «être» richtig geschrieben und ein Kreuz bekommen.

Jeder Vergleich führt die beiden Formen darum auf die fertige Form
zusammen (`String.prototype.normalize('NFC')`): `normApo` für die
getippte Antwort, `normFr` für das Französische, `schriftGleich` für
die Handschrift, `fehlerNorm` für die Fehlerarten, `wortFolge` für das
Gesprochene, und `akzentGleich` für die Karte und die freie Eingabe.
Ein fehlendes oder falsches Dach bleibt ein Fehler; die
Zusammenführung macht keine falsche Antwort richtig.

### 11.6 Das Bildschirmfoto einer Meldung

Ein Bildschirmfoto eines iPads ist hoch und schmal und überschritt auch
auf `MELD_KANTE` = 1200 Punkte verkleinert die Grenze `MELD_MAX` =
400'000 Zeichen. `bildAlsJpeg` senkt darum die Güte schrittweise (0.6,
0.45, 0.3, 0.2) und erst danach die Kante auf 800 Punkte, statt das
Bild abzulehnen. Ein graues Bild sagt mehr als gar keines.

### 11.7 Der Hinweis auf mehr Inhalt

Auf einem schmalen Schirm endet eine Karte oft genau am unteren Rand, und
nichts sagt, dass darunter noch ein Knopf steht. `mehrUnten` haengt einmal
einen Pfeil an `document.body` und meldet ihn auf `scroll`, `resize` und
einen `ResizeObserver` an; `zeigeSeite` ruft ihn nach jedem Seitenwechsel
auf. `mehrPruefen` zeigt ihn, solange mehr als `MEHR_RAND` = 24 Punkte
unter dem Rand liegen, und blendet ihn am Ende der Seite aus, samt
`pointer-events` und `tabindex`. Ein Druck fuehrt vier Fuenftel einer
Bildschirmhoehe weiter, nicht an das Ende: das Kind soll lesen koennen,
was dazwischen steht.

### 11.8 Was Luca von sich aus anbieten kann

Die Begleitung laeuft als Agent bei ElevenLabs
(`LERNHILFE_AGENT`), und ihr Auftrag liegt dort, nicht in dieser Datei.
Zwei Dinge gibt die App ihr seit V185 mit:

| Variable | Inhalt | Quelle |
|---|---|---|
| `neues` | Was die laufende Fassung gebracht hat, Wort fuer Wort | `lucaNeues()` aus `NEUIGKEITEN` |
| `fortschritt` | Antworten im Fenster, was sitzt, was wackelt | `lucaFortschritt()` aus `coachBefund()` |

Beide kommen aus der App, nicht aus dem Modell. Eine erfundene Funktion
oder eine erfundene Zahl waere schlimmer als gar kein Angebot, und der
Auftrag des Agenten verbietet beides ausdruecklich. `fortschritt` bleibt
leer, solange weniger als `COACH_MINDEST` Antworten vorliegen.

Luca stellt sich seit V185 nur noch beim ersten Mal vor. Die Unterscheidung
trifft `erinnerung`: steht dort etwas, haben die beiden schon gesprochen.
Auf die Frage, was Luca sei, kommt weiterhin jedes Mal die Antwort.

Der Name traegt kein Geschlecht, seit dem Namensentscheid vom 16.11.2026.
Zwei deutsche Texte sprachen bis V185 von «sie» und sind auf eine Form
ohne Pronomen umgestellt.

## 12. Sprache und Ton

Die Oberfläche spricht Deutsch, Englisch und Französisch. `T.de`, `T.en`
und `T.fr` halten die Texte; `t(schluessel, werte)` setzt sie ein,
`X(de,en,fr)` und `D(de,en,fr)` wählen im Programmtext.

Gesprochen wird über `/tts` (ElevenLabs). Die Begleiterin heisst in
allen drei Sprachen Luca; die Stimme hat Johannes aus drei Entwürfen
ausgesucht. Häufige Sätze liegen als Tondatei vor; die Manifeste ordnen
Text und Datei einander zu.

---

## 13. Die Verschlüsselung der Lehrmittel

Das Repository liegt offen. Die Wortschätze der Lehrmittel sind die
Zusammenstellung ihrer Verlage und stehen darum nicht lesbar darin. Sie
reisen als `*.enc` mit, AES-256-GCM, und werden im Gerät entschlüsselt.

Den Schlüssel hält der Vermittler. Das Familienkennwort wird **einmal
für die ganze Familie** eingegeben; die Anwendung holt den Schlüssel
über `/wortschatz`, legt ihn lokal ab und schreibt ihn als
`schluessel.json` in die Ablage. Jedes weitere Gerät findet ihn dort.

Der Klartext (`*.json`, `nt/kapitel-*.json`, `*_roh.txt`) steht in
`.gitignore` und bleibt auf dem Rechner.

---

## 14. Prüfung und Auslieferung

### 14.1 Die Prüfungen

106 Prüfdateien unter `tests/`. Jede startet einen Browser über
Playwright, lädt `index.html` von einem kleinen Server und prüft gegen
die laufende Anwendung, nicht gegen eine Nachbildung.

```
node tests/alles.js            # alle Dateien
node tests/alles.js stundenplan  # nur passende
```

`alles.js` kopiert die aktuelle `index.html` nach `/tmp/claude-0/wtest`
und weist die Prüfsumme nach: eine alte Kopie daneben hätte sonst alle
Prüfungen bestehen lassen, gegen die falsche Datei. Eine Datei, die ohne
Ausgabe abbricht, wird einmal wiederholt — über hundert Browser
nacheinander, und gelegentlich kommt einer nicht hoch. Der Abbruchgrund
der Prüfdatei erscheint unter der Zeile.

Stehende Prüfungen, die jede Fassung bestehen muss:

* `band.js` — die Fassungsnummer in `index.html` und in `nachricht.json`
  stimmen überein.
* `schreibweise.js` — Schweizer Schreibung: nie das scharfe s.
* `deutsch1.js`, `englisch.js`, `coach.js` — kein Satz beginnt mit einem
  W-Wort, ohne eine Frage zu sein.
* `vermittler.js` — kein Schlüssel im Klartext, der Türsteher steht.

### 14.2 Der Arbeitslauf

`.github/workflows/pruefen-und-ausliefern.yml`:

* **Prüfen** läuft bei jedem Schub auf `main`, auf `ubuntu-24.04`
  (festgeheftet: Playwright 1.56 richtet auf Ubuntu 26.04 keine
  Abhängigkeiten ein).
* **Vermittler ausliefern** läuft nur auf ausdrückliches Auslösen von
  Hand. Eine Auslieferung greift in die laufende Anlage ein, die die
  Kinder benutzen.

### 14.3 Eine Fassung ausliefern

Eine Auslieferung ist mehr als ein Schub. Sie umfasst **drei Orte**:

1. `git push origin main` — GitHub Pages liefert unter
   `https://spitzadvisory.github.io/Lernspiel/`.
2. Der Dropbox-App-Ordner `Apps\Lernspiel-Spitz`: `index.html` und
   `nachricht.json`.
3. Das Repository: `20261219_SPITZ-Lernen_Master_V180.html` unter
   `7_Private\4_IT_and_Systems\Lernspiel`. Die vorige Fassung wird
   zuerst ins Archiv kopiert, byteweise mit `cmp` geprüft und erst
   danach aus dem Arbeitsbaum entfernt.

Jede Fassung bringt Release Notes mit (`NEUIGKEITEN`), und jede neue
Funktion ist in der Anwendung selbst markiert (`neuMarke`), damit sie
auffällt und gefunden wird.

---

## 15. Die Regeln für den Inhalt

Diese Regeln gelten für jeden Text, der in der Anwendung erscheint.

1. **Lehrplan 21.** Das Niveau wird am Lehrplan abgeglichen. Ein
   Kompetenzcode steht nur dort, wo sein Wortlaut belegt ist; sonst
   nennt die Erklärung den Zyklus. Die Klasse ist immer eine Empfehlung,
   da der Lehrplan nach Zyklen ordnet.
2. **Schweizer Schreibung.** Nie das scharfe s, immer ss. Guillemets
   « » statt der deutschen Anführungszeichen. Schweizer Wortwahl:
   Primarschule, Prüfung, Thek, Jupe, Spital, Velo.
3. **Satzanfang.** Kein Satz beginnt mit einem W-Wort (Warum, Wenn, Was,
   Wer, Wo, Wie, Wann, Welche …), es sei denn, er ist eine echte Frage
   und endet mit einem Fragezeichen. Titel und Überschriften sind
   Substantivbezeichnungen, nie Fragen.
4. **Eigene Formulierungen.** Der Wortlaut der Verlage wird nicht
   abgeschrieben. Aufgaben und Texte sind eigene; die Zeichnungen folgen
   der eigenen Bildsprache, nicht derjenigen des Lehrmittels.
5. **Die Rechnung ist lesbar.** Münzen, Noten und Coach zeigen, woraus
   ihr Ergebnis folgt.
6. **Text passt in seine Karte.** Geprüft bei 390, 768 und 1280 Pixeln.

---

## 16. Neu bauen

Für eine aussenstehende Person, die das Programm nachbauen will:

1. **Die Datei.** Eine `index.html` mit einem `<style>`- und einem
   `<script>`-Block. Keine Werkzeugkette.
2. **Die Ablage.** Drei austauschbare Speicher hinter einer gemeinsamen
   Schnittstelle (`list`, `read`, `write`, `remove`). Alles Abgeleitete
   wird aus den Protokollen neu gerechnet; nichts wird doppelt gehalten.
3. **Der Vermittler.** Ein Worker, der die Schlüssel hält und die
   Herkunft prüft. Ohne ihn läuft alles ausser Ton, Spracherkennung und
   Bilderkennung.
4. **Die Themen.** Eine Funktion je Thema, die aus einer Stufe eine
   Aufgabe baut, mit Lösungsweg und Lehrplan-Hinweis. Das ist die
   eigentliche Arbeit; der Rahmen darum ist klein.
5. **Die Prüfungen zuerst.** Jede Regel, die stimmen muss, wird zur
   Prüfdatei, bevor sie gilt. Die Sammlung ist das, was eine Änderung an
   zweiundzwanzig Spielen überhaupt zulässt.

### Reihenfolge, die sich bewährt hat

1. Ablage und Profile.
2. Ein erzeugendes Spiel mit drei Themen und dem Typ `single`.
3. Der Durchgang: Vorrat, Frage, Antwort, Protokoll.
4. Der Lernstand aus den Protokollen.
5. Die Oberfläche in drei Sprachen.
6. Der Vermittler und der Ton.
7. Die Münzen.
8. Schule und Coach.
9. Fragen, Vorschläge und Meldungen.

---

## Anhang: Fassungen dieses Jahres

| Fassung | Datum | Inhalt |
|---|---|---|
| V174 | 15.12. | Noten, Münzregel, Monatsabrechnung |
| V175 | 15.12. | Prisma: elf weitere Kapitel |
| V176 | 15.12. | Prisma Kapitel 11 mit eigenen Zeichnungen |
| V177 | 19.12. | Englisch Primarschule, Deutsch um Hören, Lesen, Schreiben |
| V178 | 19.12. | Münzregel korrigiert: Wiederholung allein ist kein Betrug |
| V179 | 19.12. | Stundenplan per Foto, Prüfungen, Noten mit Niveau |
| V180 | 19.12. | Der Coach |
| V181 | 19.12. | Fragen zur App, Vorschläge, Fehlermeldung mit Bild |
| V182 | 19.12. | Prüfung fotografieren, Nachrechnen der Korrektur, Vorbereitung im Gespräch |
| V183 | 19.12. | Note oder Erwartungsstufe, beide Skalen getrennt geführt |
| V184 | 19.12. | «alle» ist kein Fach; der Akzent in zerlegter Form; Bildschirmfoto der Meldung |
| V185 | 20.12. | Pfeil für mehr Inhalt unten; Luca stellt sich einmal vor und bietet von sich aus an |

---

## 16. Schach

Schach ist kein Spiel der Fragenliste, sondern ein eigenes Fach mit
eigener Leiter, eigener Wertung und eigener Uhr. Es liegt darum neben
den Spielen und nicht in ihnen. Der Einstieg steht als Kachel auf der
Spieleseite, der Fortschritt am Profil unter `schach`.

### 16.1 Woher der Lehrplan kommt

Die Leiter folgt der Stappenmethode von Rob Brunia und Cor van
Wijgerden, die der Königlich Niederländische Schachbund trägt und die
in der Schweiz, Deutschland und Österreich verbreitet ist. Sie liefert
die Stufenfolge und die Aufgabentypen; die Verlagsangaben setzen Stufe
3 bei etwa 1600, Stufe 4 bei 1750 und Stufe 6 bei 2100.

Die Unterrichtsform folgt dem armenischen Modell. Schach ist dort seit
2011 Pflichtfach der Klassen 2 bis 4 des staatlichen Lehrplans, mit
eigener Fakultät an der Staatlichen Pädagogischen Universität
Chatschatur Abowjan. **Übernommen ist die Form, nicht der Inhalt:** den
armenischen Lehrplan im Einzelnen habe ich nicht gegen eine
Primärquelle geprüft. Daraus kommt der feste Lektionsablauf
(`SCH_LEKTIONSTEILE`): Begriff 3 Minuten, geführte Übung 5, eigene
Übung 6, Partie 4, Nachbesprechung 2 — zusammen zwanzig.

Zur Reihenfolge Endspiel gegen Taktik: Capablanca beginnt in «Chess
Fundamentals» mit den einfachen Matts, moderne Trainer unterrichten
beides nebeneinander. Ein kontrollierter Vergleich verschiedener
Reihenfolgen existiert nicht; die Folge hier ist Trainerkonsens, nicht
experimenteller Befund.

**Kein Transferversprechen.** Die App behauptet nirgends, Schach mache
besser in Mathematik. Die beste Übersichtsarbeit dazu (Sala und Gobet)
kommt zu kleinen Effekten, die unter strengen Versuchsbedingungen
verschwinden; die englische Schulstudie der Education Endowment
Foundation mit 4'009 Kindern fand eine Effektstärke von 0.01.

### 16.2 Die Regel-Engine

Eigene Darstellung im 0x88-Brett: 128 Felder, davon 64 gültig, und ein
Feld liegt genau dann auf dem Brett, wenn `(feld & 0x88) == 0`. Das
macht jede Randprüfung zu einer Rechnung.

Massgebend sind die FIDE-Regeln vom 1. Januar 2023. Umgesetzt sind
auch die Stellen, die Lehrmaterial regelmässig falsch wiedergibt:
Umwandlung in jede der vier Figuren ohne Rücksicht auf Geschlagenes,
tote Stellung endet sofort (Artikel 5.2.2), fünffache Wiederholung und
75 Züge enden von selbst (9.6), dreifache Wiederholung und 50 Züge nur
auf Anspruch (9.2, 9.3), und die Wiederholung zählt eine Stellung nur
dann als gleich, wenn auch Rochade- und en-passant-Recht gleich sind.

Der Nachweis ist Perft: die Anzahl Stellungen nach n Halbzügen aus
bekannten Teststellungen. Alle sechs Standardstellungen stimmen, die
Anfangsstellung bis Tiefe 5 (4'865'609) und Kiwipete bis Tiefe 4
(4'085'603).

Die Buchhaltung für die Wiederholung kostet je Zug eine FEN. Während
der Suche wird sie mit `S.schnell` übersprungen; das halbierte die
Rechenzeit.

### 16.3 Die Gegner

Zwei Quellen. Stockfish 19 in der einfädigen Lite-Fassung (1.85 MB
WASM) liegt unter `schach/` und läuft in einem Worker. Mehrfädig ginge
nur mit den Kopfzeilen `Cross-Origin-Opener-Policy` und
`Cross-Origin-Embedder-Policy`, die GitHub Pages nicht setzt. Die
Datei steht unter GPL-3.0 und liegt unverändert daneben, mit
`Copying.txt`.

Die eigene Engine trägt die unteren Stufen. Maia, das menschenähnliche
Modell aus der Arbeit von McIlroy-Young, Sen, Kleinberg und Anderson
(KDD 2020), deckt erst ab etwa 1100 ab; Felix ist sieben. Ein künstlich
geschwächtes Stockfish spielt makellos mit eingestreuten Zufallsfehlern,
was ein Kind verwirrt. Die eigene Engine macht den Fehler stattdessen so,
wie ein Mensch ihn macht: sie nimmt bei einem «Versehen» den zweit- oder
drittbesten Zug aus dem oberen Drittel, nicht einen zufälligen, und lässt
auf den unteren Stufen absichtlich eine Figur stehen (nie die Dame, nie
ins Matt), damit das Schlagen geübt werden kann. Ein Matt in einem Zug
nimmt jede Stufe.

**Die Leiter ist gemessen, der Nullpunkt nicht.** Die Stufen nannten
bis V188 Zahlen von 250 bis 2600; das waren Schätzungen. Am 27.12.2026
spielten die Stufen 1 bis 6 ein Rundenturnier gegeneinander, sechs
Partien je Paarung, 90 Partien insgesamt. Die Ausgleichung nach
Bradley-Terry ergibt, mit Stufe 1 als Nullpunkt: Stufe 2 bei 329, Stufe
3 bei 623, Stufe 4 bei 836, Stufe 5 bei 1213, Stufe 6 bei 1526. Die
Abstände zwischen Nachbarn liegen also bei rund 300 Punkten und nicht
bei den 200, die auf den alten Etiketten standen.

Was die Messung nicht liefert, ist der Nullpunkt. Dafür bräuchte es
Partien gegen Menschen mit bekannter Wertung. Stockfishs eigenes
`UCI_Elo` taugt nicht als Anker, weil es gegen Programme geeicht ist;
die Dokumentation nennt CCRL 40/4. Das Feld heisst darum seit V189
`haus` und nicht mehr `etwa`: es ist eine Hausskala ohne Bezug zu Elo,
und das Kind bekommt sie nie zu sehen. Gezeigt wird die Stufennummer.
`gemessen` hält fest, welche Stufen aus dem Turnier stammen (1 bis 6)
und welche fortgeschrieben sind (7 bis 10); die fortgeschriebenen
tragen auf der Auswahlseite einen Stern.

### 16.4 Die Zugkritik

Hundertstel-Bauern sind als Mass untauglich: ein Verlust von 200
entscheidet bei Gleichstand die Partie und bedeutet bei einer Dame mehr
nichts. Gerechnet wird darum in Gewinnchancen, nach der von Lichess
offengelegten Formel:

    Gewinnchance in Prozent = 50 + 50 · (2/(1+e^(−0.00368208·cp)) − 1)

Die Schwellen stehen in `Advice.scala` im Quelltext von lila: 0.3, 0.2
und 0.1 auf der Skala von −1 bis +1, also **15, 10 und 5
Prozentpunkte** für groben Fehler, Fehler und Ungenauigkeit. Die im
Netz verbreiteten 10/20/30 Prozent sind falsch. Matt hat eigene Regeln,
weil Hundertstel dort nichts aussagen; ein langsameres Matt ist kein
Vorwurf.

Die Zuggenauigkeit folgt derselben Quelle:
103.1668 · e^(−0.04354 · ΔProzentpunkte) − 3.1669.

Unter 1000 zeigt die App keine Ungenauigkeiten, nur Fehler und grobe
Fehler. Ein Kind, das nach jedem zweiten Zug eine Rüge liest, hört auf.

**Die Rückmeldung ist nicht die Engine-Zeile.** Eine Engine sagt, was
besser war, nicht warum. Die Reihenfolge (`SCH_HINWEISSTUFEN`): Stelle —
Frage — Motiv — Figur — Feld — Lösung. Das folgt der allgemeinen
Rückmeldungsforschung; Kluger und DeNisi fanden 1996, dass rund ein
Drittel aller Rückmeldungen die Leistung senkt, vor allem
personenbezogene.

### 16.5 Die Einstufung

Glicko-2 nach Mark Glickman, getrennt für Aufgaben und Partien, weil
die beiden Zahlen nachweislich auseinanderlaufen. Die Umsetzung
reproduziert Glickmans eigenes Rechenbeispiel aus
`glicko.net/glicko/glicko2.pdf` auf die zweite Stelle: 1500/200/0.06
gegen drei Gegner ergibt 1464 bei RD 151.52.

Gezeigt wird immer ein Bereich (zwei Streuungen, rund 95 Prozent), nie
eine einzelne Zahl. Vor der Einstufung zeigt die App gar keine Zahl,
sondern bietet den Einstufungslauf an: zwölf Aufgaben, die der Antwort
folgen.

**Korrektur vom 27.12.2026.** Johannes meldete, die App setze seine
Wertung zu hoch an. Er hatte recht, und die Ursache war eine Zeile in
`schEinstufungStarten`, die aus dem Ergebnis der zwölf Aufgaben eine
Partien-Wertung ableitete, mal 0.9. Dafür gibt es keine Grundlage:
Aufgaben-Wertungen liegen regelmässig deutlich über der Spielstärke
derselben Person, und das steht so in der Recherche, die dem Modul
vorausging. Wer Aufgaben um 1400 löste, bekam eine Spielstärke von 1260
angezeigt, die er über dem Brett nicht einlösen konnte. Die Ableitung
ist ersatzlos entfallen. Die Partien-Wertung beginnt bei 600 mit einer
Streuung von 350 und bewegt sich nur durch gespielte Partien; vor der
dritten Partie zeigt die App dort gar nichts.

**Zwei Angaben, zwei Skalen.** Die Aufgaben-Wertung läuft auf der
Lichess-Skala. Sie ist aussen verankert, weil Millionen Löser sie
tragen, und die App benennt sie auch so. Die Partien-Wertung läuft auf
der Hausskala der Stufen und wird nie als Zahl gezeigt, sondern als die
Stufe, gegen die das Kind mithält: `schStufeGegen` sucht die höchste
Stufe, bei der die erwartete Punktzahl noch bei mindestens 40 Prozent
liegt.

Die Klassen von US Chess (`SCH_KLASSEN`) und die Altersmediane
(`SCH_ALTER`, Meisterschaft K-12 2025) beschreiben Wertungen aus
Turnieren über dem Brett. Das ist eine dritte Skala, und weder die
Aufgaben-Wertung noch die Hausskala läuft darauf. Seit V189 ordnet die
App das Kind darauf nicht mehr ein: auf der Standseite stehen die
Klassen und der Altersmedian als Hintergrund, mit dem Satz, dass die
Stelle des Kindes darauf nur aus gewerteten Partien im Verein oder im
Turnier hervorgeht. Die früheren Angaben «über» und «unter» dem
Altersmedian sind entfallen; sie verglichen zwei verschiedene Skalen
miteinander. Turnierkinder bleiben eine ausgelesene Gruppe und keine
Altersnorm, und die App sagt das weiterhin.

### 16.6 Die Aufgaben

Aus der offenen Sammlung von Lichess (CC0, Stand 1.12.2026). Aus 6
Millionen Aufgaben wurden die gut eingependelten herausgefiltert
(Streuung ≤ 85, mindestens 200 Versuche, Beliebtheit ≥ 80) und auf die
Unterrichtsmotive abgebildet: 19'733 Aufgaben in zwölf Bändern zu je
rund 250 KB unter `schach/aufgaben/`. Geladen wird nur das Band, das
zum Können passt.

Lichess bewertet jede Aufgabe mit Glicko-2 und behandelt jeden
Lösungsversuch als Partie zwischen Spieler und Aufgabe; die App tut
dasselbe. Gezielt wird auf eine Trefferquote von 75 bis 85 Prozent.

Die verteilte Wiederholung wächst (1, 3, 7, 21, 60 Tage). Die
Woodpecker-Methode und de la Mazas «Seven Circles» verkürzen die
Abstände stattdessen; das ist die Umkehrung dessen, was die
Lernforschung zur Verteilung sagt.

### 16.7 Die drei Ansichten und die Figuren

Die Draufsicht ist die Arbeitsansicht: jedes Lehrbuch und die Notation
selbst sehen so aus. **Belege, dass eine räumliche Ansicht das Lernen
fördert, gibt es nicht — und keine, dass sie schadet.** Sie ist darum
zuschaltbar und nicht Vorgabe; das ist eine Schlussfolgerung und keine
Messung.

Die Spieleransicht kippt das Brett um 40 Grad nach hinten. Die
Gegneransicht kippt und dreht: das Kind sieht die Stellung so, wie der
Gegner sie sieht. Für die Frage «was will mein Gegner» ist das die
nützlichste der drei.

**Die Kippung rechnet die Seite selbst.** Bis V189 lag sie beim CSS
(`perspective(900px) rotateX(...)`). Das hat einen Haken: die
Fluchtweite steht in CSS-Pixeln und hängt damit an der Breite, in der
die Karte gerade gerendert wird. Eine zweite Ebene für aufrechte
Figuren liesse sich darauf nicht zuverlässig ausrichten. Seit V190
projiziert `schBrett` jeden Punkt der Brettebene selbst:

    u = bx − 180, v = by − 216
    z = v · sin(Kippwinkel)
    s = F / (F − z)              mit F = 760 Brett-Einheiten
    Bildschirm = (180 + u · s, 216 + v · cos(Kippwinkel) · s)

`s` ist zugleich der Tiefenmassstab der Figur, die dort steht: weiter
hinten kleiner, weiter vorne grösser. Der Rückweg (`unproj`) löst
dieselbe Gleichung nach `v` auf und wird fürs Antippen gebraucht. Der
sichtbare Ausschnitt wird bei jedem Kippwinkel aus den vier
projizierten Rahmenecken neu gerechnet, zuzüglich der Höhe des Königs
auf der hintersten Reihe.

**Die Figuren stehen, statt zu liegen.** Bis V189 lagen sie flach auf
dem Brett, auch in den gekippten Ansichten; die Begründung war, dass
aufgerichtete Figuren einander verdecken. Das stimmt, lässt sich aber
beherrschen: bei 40 Grad Kippung, einem König von 1.34 Feldlängen und
einem Massstab von 0.80 (`SCH_FIGURMASS`) verdeckt eine Figur knapp
zwei Reihen hinter sich, und gezeichnet wird von hinten nach vorne, so
dass die näheren die ferneren überlagern und nicht umgekehrt.

Jede Figur ist ein **Drehprofil** (`SCH_PROFIL`): eine Tabelle aus
Höhe und Radius, aus der `figurSvg` die Silhouette, die Rillen als
Ellipsenbögen, den Fussschatten und den Lichtverlauf erzeugt. Der
Springer bekommt zusätzlich einen eigenen Umriss, weil ein Pferd kein
Drehkörper ist; Turm, Dame und König bekommen Zinnen, Krone und Kreuz.
Die Verkürzung der Querschnitte ist mit 0.30 fest und folgt nicht dem
Kippwinkel: so sieht die Figur in allen drei Ansichten gleich aus, wie
es jeder Figurensatz in jedem Diagramm tut.

Ein **Saum in der Gegenfarbe** um jede Figur trennt sie von der Figur
dahinter. Ohne ihn verschmelzen drei schwarze Figuren auf derselben
Linie zu einer Säule; das war bei der ersten Umsetzung so zu sehen.

Rasterbilder wären der naheliegende Weg gewesen und sind verworfen
worden: zwölf Figuren in mehreren Ansichten müssten in Stil, Licht und
Massstab zusammenpassen, ein Bildgenerator hält das nicht konstant,
Raster wird beim Skalieren unscharf, und die Datei würde um Megabyte
schwerer, die die Kinder über Mobilfunk laden.

### 16.8 Die Uhr

Fischer-Inkrement und Bronstein-Verzögerung. Die FIDE-Einteilung rechnet
Grundzeit plus 60 mal Inkrement: bis 10 Minuten Blitz, über 10 und
unter 60 Schnellschach, ab 60 klassisch. Die Uhr erscheint ab Stufe 2,
zuerst mit 15+10 oder 25+10; Blitz erst ab Stufe 6, weil die
Nachbesprechung das Lernen trägt.

#### Die Uhr als Instrument

Gerechnet hat `schUhr` von Anfang an richtig; gezeigt wurde sie nicht.
Zwei Fehler haben sie bis V189 versteckt. Die Bedenkzeiten ausser
«Ohne Uhr» standen erst ab Stufe 2 zur Wahl (`abStufe`), und wer noch
keine Stufe hatte, sah überhaupt keine; ausserdem wurde die getroffene
Wahl nirgends gespeichert, so dass jede Partie wieder bei «Ohne Uhr»
begann. Seit V190 stehen 25+10 und 15+10 allen offen, 10+5 ab Stufe 1,
5+3 ab Stufe 3 und 3+2 ab Stufe 5 — Blitz ohne Sicherheit im Zug
lehrt nichts. Die Wahl liegt am Profil unter `zeit`.

`schUhrwerk` zeigt die Uhr: zwei Felder nebeneinander, das laufende
angehoben und dunkel unterlegt, das andere gedämpft, ein
Fallblättchen, das bei Zeitüberschreitung rot wird, Warnfarbe unter
dreissig Sekunden, und das Inkrement für 1.4 Sekunden sichtbar,
sobald es dazukommt. `U.pause()` und `U.weiter()` halten die Uhr an
und rechnen die gelaufene Zeit dabei ab, damit die Pause nicht
mitzählt.

### 16.9 Partien, Spieler und Strategie

Fünf nachspielbare Partien, zwölf Spielerporträts, neun Fallen in zwei
Körben — die einen, weil sie ein wiederkehrendes Motiv tragen, die
anderen nur zum Abwehren, weil sie das Spiel auf den einen Trick
antrainieren.

Die Zugfolgen sind Tatsachen aus den üblichen Sammlungen; **jede wird
von der Prüfung nachgespielt**, und was nicht durchläuft, kommt nicht
hinein. Die Erklärungen sind selbst geschrieben.

**Zur Psychologie.** Der Spielstil dieser Spieler ist dokumentiert und
unbestritten. Nicht belegt ist der Schritt von dort zur Persönlichkeit:
eine geprüfte Korrelation zwischen Persönlichkeitsmerkmalen und
Spielstil gibt es nicht. Die Porträts sagen darum, wie jemand spielte,
und nennen alles Weitere als Zuschreibung. Was am Brett tatsächlich
messbar ist und hierher gehört, ist etwas anderes: Eröffnungswahl nach
Gegner, Risiko nach Turnierstand, Verhalten in Zeitnot — Laskers Spiel
gegen den Menschen und Tals Rechnung über die Uhr des Gegners.

Daraus wird das Strategietraining: dieselbe Stellung, zwei benannte
Pläne. Bewertet wird zuerst, ob der Zug dem gewählten Plan dient, und
erst danach, ob er gut ist.

### 16.10 Die Sprache

Figurennamen und Notationsbuchstaben in allen drei Sprachen (D/T/L/S
gegen Q/R/B/N gegen D/T/F/C), rund 45 Fachbegriffe dreisprachig, und
die deutschen Lehnwörter erklärt, die das Schach weltweit benutzt
(Zugzwang, Zwischenzug, Luft, Fingerfehler, Patzer, Kiebitz).
Durchgehend Schweizer Schreibweise.

Die Sprachsteuerung nimmt Figurenwörter in allen drei Sprachen und das
Buchstabenalphabet aus Anhang D der FIDE-Regeln — Anna, Bella, Cesar,
David, Eva, Felix, Gustav, Hector —, das ohnehin deutsch gebildet ist.
Erkannt wird nur gegen die Liste der legalen Züge, und bei zwei
ähnlich guten Treffern sinkt die Zuversicht beider, damit die App
nachfragt. Ein Zusammenstoss bleibt und ist benannt: gesprochenes «D»
ist auf Deutsch und Französisch die Dame und zugleich eine Linie.

### 16.11 Die Eröffnungsbibliothek

31 Eröffnungen in fünf Familien (`SCH_FAMILIE`): offene Spiele,
halboffene, geschlossene, indische Verteidigungen und Flankenspiele.
Je Eintrag stehen der ECO-Bereich, die Zugfolge so weit, wie der Name
reicht, die Idee, der Plan beider Seiten und die Bauernstellung, die
daraus entsteht — alles dreisprachig. Die Sizilianische trägt drei
benannte Varianten (Najdorf, Drachen, Sweschnikow).

**Ein Variantenbaum fehlt bewusst.** Für Kinder dieses Alters zählt
der Plan und nicht die fünfzehnte Abweichung; eine Datenbank wäre
Ballast. Die Zugfolgen sind Tatsachen und gehören niemandem, die
Erläuterungen sind eigener Text.

Der Trainer (`schEroeffnungUeben`) spielt die Gegenseite und lässt das
Kind die Züge der Eröffnung ziehen. Ein abweichender Zug wird nicht
ausgeführt, sondern benannt, mit dem Hinweis, dass er nicht gegen die
Regeln verstösst, sondern in eine andere Eröffnung führt. Das Kind
kann sich den Zug zeigen lassen; die Umwege werden gezählt und am
Ende genannt.

`schZugtext` setzt die Zugnummern davor und übersetzt die
Figurenbuchstaben in die Sprache, in der die App läuft. Gespeichert
sind die Züge in deutscher Notation; ein englischer Text, in dem
«Sf3» steht, wäre falsch.

### 16.12 Die berühmten Partien

Zehn Partien, jede Zug für Zug zum Durchklicken. Die fünf aus V188
(Opernpartie, Unsterbliche, Immergrüne, Partie des Jahrhunderts,
Orang-Utan-Partie) sind in V190 um fünf ergänzt worden: Steinitz gegen
von Bardeleben (Hastings 1895), Lasker gegen Bauer (Amsterdam 1889,
das Opfer beider Läufer), Réti gegen Bogoljubow (New York 1924),
Botwinnik gegen Capablanca (AVRO 1938) und Kasparow gegen Topalow
(Wijk aan Zee 1999).

**Jede der fünf Zugfolgen ist gegen zwei voneinander unabhängige
Quellen geprüft worden**, bevor sie aufgenommen wurde; eine aus dem
Gedächtnis geschriebene Zugfolge wäre eine Erfindung. Die Quellen
waren die PgnMentor-Turnierdateien in `rozim/ChessData` und je eine
zweite, davon unabhängige Sammlung. Bei Lasker gegen Bauer weichen die
Quellen in der Zugfolge 6.Sc3/7.Sf3 gegen 6.Sf3/7.Sc3 ab — dieselbe
Stellung, andere Reihenfolge; übernommen ist die Fassung, die zwei von
drei Quellen zeigen. Zusätzlich spielt die Prüfung jede Partie durch
die eigene Regelmaschine; ein unmöglicher Zug fiele dort auf.

Vier der fünf endeten historisch durch Aufgabe und nicht mit Matt;
sie tragen darum `aufgabe:true`, damit die Prüfung sie nicht als
unvollständig meldet.

### 16.13 Was fehlt

- Maia als menschenähnlicher Gegner für 1100 bis 1900 ist vorbereitet,
  aber nicht eingebaut; die eigene Engine deckt den Bereich vorerst ab.
- Endspieltabellen (Syzygy) sind nicht eingebunden; die Endspiele
  werden gegen die Engine gespielt.
- Der Lehrplan 21 führt Schach nicht als Fach. Der Abgleich, den die
  übrigen Spiele haben, entfällt hier; Massstab sind die Stufen der
  Stappenmethode und die Glicko-Einstufung.
- Eine Eröffnungsdatenbank mit Variantenbaum fehlt weiterhin und ist
  nicht geplant (16.11).
- Der Nullpunkt der Stufenleiter ist offen. Die Abstände stehen aus dem
  Turnier vom 27.12.2026 fest, die Lage der Leiter nicht. Sobald
  Johannes oder Valentin gegen Gegner mit bekannter Wertung spielen —
  Verein, Turnier, Schulschach —, lässt sich der Nullpunkt nachträglich
  setzen, und erst dann darf die App wieder eine Elo-nahe Zahl nennen.
- Die Stufen 7 bis 10 sind nicht gemessen, sondern mit dem gemessenen
  Abstand von rund 310 Punkten fortgeschrieben. Eine Messung auf Tiefe
  4 dauert je Partie mehrere Minuten; sie steht aus.
