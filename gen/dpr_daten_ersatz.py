# -*- coding: utf-8 -*-
"""Modalverben im Perfekt: Ersatzinfinitiv oder Partizip.

Jeder Eintrag: (Ausgangssatz, Perfekt richtig, Perfekt falsch).
Steht beim Modalverb ein Infinitiv, bildet das Perfekt einen zweiten
Infinitiv; dasselbe gilt fuer sehen, hoeren, lassen und heissen. Ohne
Infinitiv ist das Modalverb ein Vollverb und bekommt sein Partizip.
Die falsche Form ist jeweils die verwechselte: Partizip statt
Ersatzinfinitiv und umgekehrt.
"""

ERSATZ = [
    # ---------- koennen ----------
    ('Er kann nicht kommen.', 'Er hat nicht kommen können.', 'Er hat nicht kommen gekonnt.'),
    ('Ich kann das Lied nicht singen.', 'Ich habe das Lied nicht singen können.', 'Ich habe das Lied nicht singen gekonnt.'),
    ('Wir können den Zug noch erreichen.', 'Wir haben den Zug noch erreichen können.', 'Wir haben den Zug noch erreichen gekonnt.'),
    ('Sie kann die Schrift kaum lesen.', 'Sie hat die Schrift kaum lesen können.', 'Sie hat die Schrift kaum lesen gekonnt.'),
    ('Niemand kann ihm helfen.', 'Niemand hat ihm helfen können.', 'Niemand hat ihm helfen gekonnt.'),
    ('Du kannst dich darauf verlassen.', 'Du hast dich darauf verlassen können.', 'Du hast dich darauf verlassen gekonnt.'),
    ('Ich kann die Türe nicht öffnen.', 'Ich habe die Türe nicht öffnen können.', 'Ich habe die Türe nicht öffnen gekonnt.'),
    ('Er kann den Fehler rasch finden.', 'Er hat den Fehler rasch finden können.', 'Er hat den Fehler rasch finden gekonnt.'),
    ('Wir können im Garten essen.', 'Wir haben im Garten essen können.', 'Wir haben im Garten essen gekonnt.'),
    ('Sie kann die Aufgabe allein lösen.', 'Sie hat die Aufgabe allein lösen können.', 'Sie hat die Aufgabe allein lösen gekonnt.'),
    ('Ihr könnt den Weg abkürzen.', 'Ihr habt den Weg abkürzen können.', 'Ihr habt den Weg abkürzen gekonnt.'),
    ('Das Kind kann schon selber essen.', 'Das Kind hat schon selber essen können.', 'Das Kind hat schon selber essen gekonnt.'),

    # ---------- wollen ----------
    ('Wir wollen zahlen.', 'Wir haben zahlen wollen.', 'Wir haben zahlen gewollt.'),
    ('Er will das Zimmer streichen.', 'Er hat das Zimmer streichen wollen.', 'Er hat das Zimmer streichen gewollt.'),
    ('Sie wollen den Hund mitnehmen.', 'Sie haben den Hund mitnehmen wollen.', 'Sie haben den Hund mitnehmen gewollt.'),
    ('Ich will dich nicht stören.', 'Ich habe dich nicht stören wollen.', 'Ich habe dich nicht stören gewollt.'),
    ('Du willst früher gehen.', 'Du hast früher gehen wollen.', 'Du hast früher gehen gewollt.'),
    ('Wir wollen den Schrank verschieben.', 'Wir haben den Schrank verschieben wollen.', 'Wir haben den Schrank verschieben gewollt.'),
    ('Er will niemanden wecken.', 'Er hat niemanden wecken wollen.', 'Er hat niemanden wecken gewollt.'),
    ('Sie will das Bild selber malen.', 'Sie hat das Bild selber malen wollen.', 'Sie hat das Bild selber malen gewollt.'),
    ('Ihr wollt am See übernachten.', 'Ihr habt am See übernachten wollen.', 'Ihr habt am See übernachten gewollt.'),
    ('Die Klasse will das Stück aufführen.', 'Die Klasse hat das Stück aufführen wollen.', 'Die Klasse hat das Stück aufführen gewollt.'),

    # ---------- moegen ----------
    ('Sie mag nicht reden.', 'Sie hat nicht reden mögen.', 'Sie hat nicht reden gemocht.'),
    ('Er mag die Suppe nicht probieren.', 'Er hat die Suppe nicht probieren mögen.', 'Er hat die Suppe nicht probieren gemocht.'),
    ('Ich mag heute nicht aufräumen.', 'Ich habe heute nicht aufräumen mögen.', 'Ich habe heute nicht aufräumen gemocht.'),
    ('Wir mögen nicht länger warten.', 'Wir haben nicht länger warten mögen.', 'Wir haben nicht länger warten gemocht.'),
    ('Niemand mag den Anfang machen.', 'Niemand hat den Anfang machen mögen.', 'Niemand hat den Anfang machen gemocht.'),
    ('Sie mag nicht zuschauen.', 'Sie hat nicht zuschauen mögen.', 'Sie hat nicht zuschauen gemocht.'),

    # ---------- duerfen ----------
    ('Er darf nicht bleiben.', 'Er hat nicht bleiben dürfen.', 'Er hat nicht bleiben gedurft.'),
    ('Wir dürfen den Computer benützen.', 'Wir haben den Computer benützen dürfen.', 'Wir haben den Computer benützen gedurft.'),
    ('Ich darf länger aufbleiben.', 'Ich habe länger aufbleiben dürfen.', 'Ich habe länger aufbleiben gedurft.'),
    ('Du darfst die Katze streicheln.', 'Du hast die Katze streicheln dürfen.', 'Du hast die Katze streicheln gedurft.'),
    ('Sie darf das Velo behalten.', 'Sie hat das Velo behalten dürfen.', 'Sie hat das Velo behalten gedurft.'),
    ('Die Kinder dürfen barfuss laufen.', 'Die Kinder haben barfuss laufen dürfen.', 'Die Kinder haben barfuss laufen gedurft.'),
    ('Niemand darf die Werkstatt betreten.', 'Niemand hat die Werkstatt betreten dürfen.', 'Niemand hat die Werkstatt betreten gedurft.'),
    ('Ihr dürft euch den Platz aussuchen.', 'Ihr habt euch den Platz aussuchen dürfen.', 'Ihr habt euch den Platz aussuchen gedurft.'),

    # ---------- muessen ----------
    ('Sie müssen aussteigen.', 'Sie haben aussteigen müssen.', 'Sie haben aussteigen gemusst.'),
    ('Ich muss zu Hause bleiben.', 'Ich habe zu Hause bleiben müssen.', 'Ich habe zu Hause bleiben gemusst.'),
    ('Wir müssen den Weg zurückgehen.', 'Wir haben den Weg zurückgehen müssen.', 'Wir haben den Weg zurückgehen gemusst.'),
    ('Er muss die Arbeit wiederholen.', 'Er hat die Arbeit wiederholen müssen.', 'Er hat die Arbeit wiederholen gemusst.'),
    ('Du musst früh aufstehen.', 'Du hast früh aufstehen müssen.', 'Du hast früh aufstehen gemusst.'),
    ('Die Klasse muss den Text abschreiben.', 'Die Klasse hat den Text abschreiben müssen.', 'Die Klasse hat den Text abschreiben gemusst.'),
    ('Man muss den Weg sperren.', 'Man hat den Weg sperren müssen.', 'Man hat den Weg sperren gemusst.'),
    ('Ich muss lange suchen.', 'Ich habe lange suchen müssen.', 'Ich habe lange suchen gemusst.'),
    ('Sie müssen das Zelt abbauen.', 'Sie haben das Zelt abbauen müssen.', 'Sie haben das Zelt abbauen gemusst.'),
    ('Wir müssen zweimal umsteigen.', 'Wir haben zweimal umsteigen müssen.', 'Wir haben zweimal umsteigen gemusst.'),

    # ---------- sollen ----------
    ('Ich soll den Brief abholen.', 'Ich habe den Brief abholen sollen.', 'Ich habe den Brief abholen gesollt.'),
    ('Du sollst die Tür schliessen.', 'Du hast die Tür schliessen sollen.', 'Du hast die Tür schliessen gesollt.'),
    ('Wir sollen uns vorne anstellen.', 'Wir haben uns vorne anstellen sollen.', 'Wir haben uns vorne anstellen gesollt.'),
    ('Er soll das Formular ausfüllen.', 'Er hat das Formular ausfüllen sollen.', 'Er hat das Formular ausfüllen gesollt.'),
    ('Ihr sollt die Hefte abgeben.', 'Ihr habt die Hefte abgeben sollen.', 'Ihr habt die Hefte abgeben gesollt.'),
    ('Sie soll den Schlüssel mitbringen.', 'Sie hat den Schlüssel mitbringen sollen.', 'Sie hat den Schlüssel mitbringen gesollt.'),

    # ---------- sehen, hoeren, lassen, heissen ----------
    ('Ich sehe es kommen.', 'Ich habe es kommen sehen.', 'Ich habe es kommen gesehen.'),
    ('Wir sehen den Hirsch über die Wiese laufen.', 'Wir haben den Hirsch über die Wiese laufen sehen.', 'Wir haben den Hirsch über die Wiese laufen gesehen.'),
    ('Sie sieht ihn am Fenster stehen.', 'Sie hat ihn am Fenster stehen sehen.', 'Sie hat ihn am Fenster stehen gesehen.'),
    ('Ich höre ihn spielen.', 'Ich habe ihn spielen hören.', 'Ich habe ihn spielen gehört.'),
    ('Wir hören den Zug einfahren.', 'Wir haben den Zug einfahren hören.', 'Wir haben den Zug einfahren gehört.'),
    ('Er hört sie im Garten singen.', 'Er hat sie im Garten singen hören.', 'Er hat sie im Garten singen gehört.'),
    ('Sie lässt das Buch liegen.', 'Sie hat das Buch liegen lassen.', 'Sie hat das Buch liegen gelassen.'),
    ('Er lässt den Schirm im Zug stehen.', 'Er hat den Schirm im Zug stehen lassen.', 'Er hat den Schirm im Zug stehen gelassen.'),
    ('Wir lassen das Auto reparieren.', 'Wir haben das Auto reparieren lassen.', 'Wir haben das Auto reparieren gelassen.'),
    ('Sie lässt die Kinder draussen spielen.', 'Sie hat die Kinder draussen spielen lassen.', 'Sie hat die Kinder draussen spielen gelassen.'),
    ('Er heisst mich kommen.', 'Er hat mich kommen heissen.', 'Er hat mich kommen geheissen.'),
    ('Die Lehrerin heisst uns warten.', 'Die Lehrerin hat uns warten heissen.', 'Die Lehrerin hat uns warten geheissen.'),

    # ---------- Modalverb als Vollverb: Partizip ----------
    ('Das wollte ich nicht.', 'Das habe ich nicht gewollt.', 'Das habe ich nicht wollen.'),
    ('Süssigkeiten mag ich immer.', 'Süssigkeiten habe ich immer gemocht.', 'Süssigkeiten habe ich immer mögen.'),
    ('Er kann gut Französisch.', 'Er hat gut Französisch gekonnt.', 'Er hat gut Französisch können.'),
    ('Ich mag keinen Rosenkohl.', 'Ich habe keinen Rosenkohl gemocht.', 'Ich habe keinen Rosenkohl mögen.'),
    ('Sie darf das nicht.', 'Sie hat das nicht gedurft.', 'Sie hat das nicht dürfen.'),
    ('Wir müssen in die Stadt.', 'Wir haben in die Stadt gemusst.', 'Wir haben in die Stadt müssen.'),
    ('Er will es so.', 'Er hat es so gewollt.', 'Er hat es so wollen.'),
    ('Das Kind mag die Suppe nicht.', 'Das Kind hat die Suppe nicht gemocht.', 'Das Kind hat die Suppe nicht mögen.'),
    ('Ich kann das Gedicht auswendig.', 'Ich habe das Gedicht auswendig gekonnt.', 'Ich habe das Gedicht auswendig können.'),
    ('Du darfst das nicht.', 'Du hast das nicht gedurft.', 'Du hast das nicht dürfen.'),
    ('Sie will nach Hause.', 'Sie hat nach Hause gewollt.', 'Sie hat nach Hause wollen.'),
    ('Wir mögen diese Musik.', 'Wir haben diese Musik gemocht.', 'Wir haben diese Musik mögen.'),
    ('Er muss zum Zahnarzt.', 'Er hat zum Zahnarzt gemusst.', 'Er hat zum Zahnarzt müssen.'),
    ('Das kann sie gut.', 'Das hat sie gut gekonnt.', 'Das hat sie gut können.'),
    ('Ich will kein Eis.', 'Ich habe kein Eis gewollt.', 'Ich habe kein Eis wollen.'),

    # ---------- gemischt, weitere Infinitivfaelle ----------
    ('Er kann sich nicht entscheiden.', 'Er hat sich nicht entscheiden können.', 'Er hat sich nicht entscheiden gekonnt.'),
    ('Wir wollen uns das Spiel ansehen.', 'Wir haben uns das Spiel ansehen wollen.', 'Wir haben uns das Spiel ansehen gewollt.'),
    ('Sie muss die Treppe hochtragen.', 'Sie hat die Treppe hochtragen müssen.', 'Sie hat die Treppe hochtragen gemusst.'),
    ('Du darfst den Rest behalten.', 'Du hast den Rest behalten dürfen.', 'Du hast den Rest behalten gedurft.'),
    ('Ich soll das Fenster putzen.', 'Ich habe das Fenster putzen sollen.', 'Ich habe das Fenster putzen gesollt.'),
    ('Er mag den Streit nicht schlichten.', 'Er hat den Streit nicht schlichten mögen.', 'Er hat den Streit nicht schlichten gemocht.'),
    ('Wir können den Berg bei Nebel nicht sehen.', 'Wir haben den Berg bei Nebel nicht sehen können.', 'Wir haben den Berg bei Nebel nicht sehen gekonnt.'),
    ('Sie will die Arbeit zu Ende bringen.', 'Sie hat die Arbeit zu Ende bringen wollen.', 'Sie hat die Arbeit zu Ende bringen gewollt.'),
    ('Man muss die Fenster schliessen.', 'Man hat die Fenster schliessen müssen.', 'Man hat die Fenster schliessen gemusst.'),
    ('Ihr dürft die Bilder anschauen.', 'Ihr habt die Bilder anschauen dürfen.', 'Ihr habt die Bilder anschauen gedurft.'),
    ('Ich kann ihn nicht erreichen.', 'Ich habe ihn nicht erreichen können.', 'Ich habe ihn nicht erreichen gekonnt.'),
    ('Er soll die Zahlen prüfen.', 'Er hat die Zahlen prüfen sollen.', 'Er hat die Zahlen prüfen gesollt.'),
    ('Wir müssen den Termin verschieben.', 'Wir haben den Termin verschieben müssen.', 'Wir haben den Termin verschieben gemusst.'),
    ('Sie kann die Melodie nachspielen.', 'Sie hat die Melodie nachspielen können.', 'Sie hat die Melodie nachspielen gekonnt.'),
    ('Du willst die Geschichte zu Ende hören.', 'Du hast die Geschichte zu Ende hören wollen.', 'Du hast die Geschichte zu Ende hören gewollt.'),
    ('Er darf den Hund füttern.', 'Er hat den Hund füttern dürfen.', 'Er hat den Hund füttern gedurft.'),
    ('Ich muss den Umweg nehmen.', 'Ich habe den Umweg nehmen müssen.', 'Ich habe den Umweg nehmen gemusst.'),
    ('Wir sollen das Material mitbringen.', 'Wir haben das Material mitbringen sollen.', 'Wir haben das Material mitbringen gesollt.'),
    ('Sie mögen nicht weiterfahren.', 'Sie haben nicht weiterfahren mögen.', 'Sie haben nicht weiterfahren gemocht.'),
    ('Das Kind kann die Schnur nicht lösen.', 'Das Kind hat die Schnur nicht lösen können.', 'Das Kind hat die Schnur nicht lösen gekonnt.'),
    ('Er will die Wahrheit sagen.', 'Er hat die Wahrheit sagen wollen.', 'Er hat die Wahrheit sagen gewollt.'),
    ('Wir dürfen am Feuer sitzen.', 'Wir haben am Feuer sitzen dürfen.', 'Wir haben am Feuer sitzen gedurft.'),
    ('Sie muss den Brief neu schreiben.', 'Sie hat den Brief neu schreiben müssen.', 'Sie hat den Brief neu schreiben gemusst.'),
    ('Ich kann die Schrift entziffern.', 'Ich habe die Schrift entziffern können.', 'Ich habe die Schrift entziffern gekonnt.'),
    ('Du sollst den Platz frei halten.', 'Du hast den Platz frei halten sollen.', 'Du hast den Platz frei halten gesollt.'),
    ('Er lässt die Tür offen stehen.', 'Er hat die Tür offen stehen lassen.', 'Er hat die Tür offen stehen gelassen.'),
    ('Wir hören die Glocken läuten.', 'Wir haben die Glocken läuten hören.', 'Wir haben die Glocken läuten gehört.'),
    ('Sie sieht das Unglück nahen.', 'Sie hat das Unglück nahen sehen.', 'Sie hat das Unglück nahen gesehen.'),
    ('Ich lasse den Koffer stehen.', 'Ich habe den Koffer stehen lassen.', 'Ich habe den Koffer stehen gelassen.'),
    ('Er kann die Antwort nicht erraten.', 'Er hat die Antwort nicht erraten können.', 'Er hat die Antwort nicht erraten gekonnt.'),
]
