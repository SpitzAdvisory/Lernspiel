# Unterlagen zu SPITZ Lernen

Dieser Ordner sammelt die Dokumente zur App. Dateien nach dem Schema
`yyyymmdd_Name_Vx`; das Datum steht über der Versionsnummer.

## Bestand

| Datei | Inhalt |
|---|---|
| `20261219_SPITZ-Lernen_Dokumentation_V1.md` | **Die vollständige Dokumentation, Stand V180.** Zweck, Ablage, Vermittler, Spiele, Aufgabentypen, Durchgang, Münzen, Schule, Coach, Prüfung und Auslieferung, dazu eine Anleitung zum Neubau |
| `20261031_SPITZ-Lernen_Stand-und-Sicherung_V1.md` | Bestand, die vier Sicherungsorte, Tabelle aller 54 Fassungen, Befehl zum Zurückholen |
| `20261031_SPITZ-Lernen_Architektur-heute_V1.md` | Aufbau der App heute, in gewöhnlichen Worten, mit fünf Bildern |
| `20261031_SPITZ-Lernen_Architektur-kuenftig_V1.md` | Die fünf geplanten Änderungen, mit zwei Bildern |
| `20261031_SPITZ-Lernen_Unterlagen_V1.html` | Alle drei Dokumente in einer Datei, Bilder eingebettet, ohne Netz lesbar |

Die drei Dokumente vom 31. Oktober 2026 beschreiben den Stand V85 und
sind überholt. Sie bleiben als Zeitbild liegen; was heute gilt, steht in
der Dokumentation vom 19. Dezember.

## Bilder

| Datei | Zeigt |
|---|---|
| `bild1_uebersicht.svg` | Die Teile und wo sie liegen |
| `bild2_sprachweg.svg` | Der Weg einer gesprochenen Antwort |
| `bild3_schluessel.svg` | Der Schlüssel und die Tür |
| `bild4_fassungen.svg` | Fassungen und Sicherung |
| `bild5_kreislauf.svg` | Der Kreislauf einer Aufgabe |
| `bild6_sprachpartnerin.svg` | Die Sprachpartnerin, geplanter Ablauf |
| `bild7_umbau.svg` | Auslieferung und Sicherung nach dem Umbau |

## Neu bauen

Die HTML-Fassung entsteht aus den Markdown-Dateien und den Zeichnungen:

```
cd docs
python3 bauen.py
```

Braucht `pip install markdown`. Nach einer Änderung an einem Dokument oder an
einer Zeichnung neu laufen lassen.

## Lesereihenfolge

Zum Einstieg `Architektur-heute`, Abschnitt 2 und 3. Für die Frage, wie eine
verlorene Fassung zurückkommt, `Stand-und-Sicherung`, Abschnitt 3. Für die
anstehende Entscheidung `Architektur-kuenftig`, Abschnitt 9.

## Beilagen ausserhalb dieses Ordners

- `20261031_SPITZ-Lernen_Spielstaende_V1.zip` — 161 Protokolle und drei Profile,
  im OneDrive-Archiv unter `Ablage\_Archive\Lernspiel\`.
- `agent/sprachpartnerin.json` — der Bauplan der Sprachpartnerin mit allen
  Kennungen, Befunden und offenen Punkten.
- `agent/anweisung.txt` — die zwölf Regeln im Wortlaut.
