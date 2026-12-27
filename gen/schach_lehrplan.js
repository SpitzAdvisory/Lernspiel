/* ============================================================
   SPITZ Lernen — Schach: Lehrplan
   ============================================================
   Die Leiter folgt der Stappenmethode von Rob Brunia und Cor van
   Wijgerden, die der Koeniglich Niederlaendische Schachbund traegt und
   die in der Schweiz, Deutschland und Oesterreich verbreitet ist. Sie
   liefert die Stufenfolge und die Aufgabentypen.

   Die Unterrichtsform folgt dem armenischen Modell: Schach ist dort
   seit 2011 Pflichtfach der Klassen 2 bis 4, mit eigener Fakultaet an
   der Staatlichen Paedagogischen Universitaet Chatschatur Abowjan.
   Daraus kommt nicht der Inhalt - den Lehrplan im Einzelnen habe ich
   nicht gegen eine Primaerquelle geprueft -, sondern die Form: fester
   Lektionsablauf, Begruendungszwang, Hausaufgabe, Beurteilung.

   Jede Lektion: Begriff - gefuehrte Uebung - eigene Uebung - Partie -
   Nachbesprechung. Zwanzig Minuten. Das Kind muss seine Wahl
   begruenden, bevor der Zug zaehlt. */

const SCH_LEKTIONSTEILE=[
 {id:'begriff', min:3, de:'Begriff',   en:'Concept',       fr:'Notion'},
 {id:'gefuehrt',min:5, de:'Geführte Übung',en:'Guided practice',fr:'Exercice guidé'},
 {id:'eigen',   min:6, de:'Eigene Übung',  en:'Own practice',   fr:'Exercice autonome'},
 {id:'partie',  min:4, de:'Partie',        en:'Game',           fr:'Partie'},
 {id:'nachher', min:2, de:'Nachbesprechung',en:'Review',        fr:'Bilan'}];

/* Die Stufen. `ziel` ist die Spielstaerke, bei der die Stufe nach den
   Angaben des Verlags etwa endet; sie dient der Einordnung, nicht als
   Pruefung. */
const SCH_STUFE=[
 {nr:0,ab:6,ziel:200,
  n:{de:'Stufe 0 — Das Brett',en:'Step 0 — The board',fr:'Niveau 0 — L’échiquier'},
  themen:['brett','felder','figuren','zugarten'],
  text:{de:'Felder benennen, Farben erkennen, jede Figur ziehen und schlagen lassen.',
   en:'Name the squares, see the colours, move and capture with every piece.',
   fr:'Nommer les cases, voir les couleurs, déplacer et prendre avec chaque pièce.'}},
 {nr:1,ab:6,ziel:600,
  n:{de:'Stufe 1 — Die Regeln',en:'Step 1 — The rules',fr:'Niveau 1 — Les règles'},
  themen:['schach','matt','patt','rochade','enpassant','umwandlung','mattin1','schlagen'],
  text:{de:'Alle Regeln, Matt in einem Zug, freie Figuren schlagen.',
   en:'All the rules, mate in one, taking what is free.',
   fr:'Toutes les règles, mat en un, prendre ce qui est libre.'}},
 {nr:2,ab:7,ziel:1000,
  n:{de:'Stufe 2 — Doppelangriff',en:'Step 2 — Double attack',fr:'Niveau 2 — Attaque double'},
  themen:['gabel','fesselung','spiess','abzug','mattin2','damematt','turmmatt','opposition'],
  text:{de:'Gabel, Fesselung, Spiess, Abzug; Matt mit Dame und mit Turm; die Opposition.',
   en:'Fork, pin, skewer, discovered attack; mate with queen and rook; the opposition.',
   fr:'Fourchette, clouage, enfilade, découverte ; mat avec dame et tour ; l’opposition.'}},
 {nr:3,ab:8,ziel:1400,
  n:{de:'Stufe 3 — Kombination',en:'Step 3 — Combination',fr:'Niveau 3 — Combinaison'},
  themen:['ablenkung','hinlenkung','ueberlastung','grundreihe','zwischenzug','quadrat',
   'freibauer','eroeffnungsregeln'],
  text:{de:'Ablenkung, Hinlenkung, Überlastung, Grundreihe; die Regel vom Quadrat; die Eröffnungsgrundsätze.',
   en:'Deflection, decoy, overloading, back rank; the rule of the square; the opening principles.',
   fr:'Déviation, attraction, surcharge, dernière rangée ; la règle du carré ; les principes d’ouverture.'}},
 {nr:4,ab:9,ziel:1700,
  n:{de:'Stufe 4 — Plan und Stellung',en:'Step 4 — Plan and position',fr:'Niveau 4 — Plan et position'},
  themen:['schwachefelder','offenelinie','bauernstruktur','lucena','philidor','turmendspiel',
   'laeuferpaar','vorposten'],
  text:{de:'Schwache Felder, offene Linien, Bauernstruktur; Lucena und Philidor; das Läuferpaar.',
   en:'Weak squares, open files, pawn structure; Lucena and Philidor; the bishop pair.',
   fr:'Cases faibles, colonnes ouvertes, structure de pions ; Lucena et Philidor ; la paire de fous.'}},
 {nr:5,ab:10,ziel:2000,
  n:{de:'Stufe 5 — Strategie',en:'Step 5 — Strategy',fr:'Niveau 5 — Stratégie'},
  themen:['prophylaxe','angriffkoenig','zentrum','figurentausch','schlechterlaeufer',
   'qualitaetsopfer','zugzwang','festung'],
  text:{de:'Prophylaxe, Königsangriff, Zentrumsbeherrschung, der richtige Tausch, das Qualitätsopfer.',
   en:'Prophylaxis, attacking the king, control of the centre, the right exchange, the exchange sacrifice.',
   fr:'Prophylaxie, attaque du roi, contrôle du centre, le bon échange, le sacrifice de qualité.'}},
 {nr:6,ab:11,ziel:2200,
  n:{de:'Stufe 6 — Turnierpraxis',en:'Step 6 — Tournament practice',fr:'Niveau 6 — Pratique du tournoi'},
  themen:['uhr','zeitnot','eroeffnungsrepertoire','vorbereitung','remisschlussfolgerung',
   'notation','anstand'],
  text:{de:'Die Uhr, die Zeitnot, ein eigenes Repertoire, die Vorbereitung auf den Gegner, das Verhalten am Brett.',
   en:'The clock, time trouble, your own repertoire, preparing for the opponent, conduct at the board.',
   fr:'La pendule, le zeitnot, un répertoire, la préparation, le comportement.'}}];

/* ---- Die Begriffe in drei Sprachen ----
   Die Motivnamen sind die der Lehrwerke. Schweizer Schreibweise: ss
   statt scharfem s. */
const SCH_BEGRIFF={
 gabel:{de:'Gabel',en:'fork',fr:'fourchette',
  erkl:{de:'Eine Figur greift zwei auf einmal an.',en:'One piece attacks two at once.',fr:'Une pièce en attaque deux à la fois.'}},
 doppelangriff:{de:'Doppelangriff',en:'double attack',fr:'attaque double'},
 fesselung:{de:'Fesselung',en:'pin',fr:'clouage',
  erkl:{de:'Eine Figur darf nicht wegziehen, weil dahinter etwas Wertvolleres steht.',
   en:'A piece may not move away because something more valuable stands behind it.',
   fr:'Une pièce ne peut pas bouger car une pièce plus précieuse est derrière.'}},
 spiess:{de:'Spiess',en:'skewer',fr:'enfilade',
  erkl:{de:'Wie die Fesselung, nur umgekehrt: vorne steht das Wertvollere.',
   en:'Like the pin, reversed: the more valuable piece stands in front.',
   fr:'Comme le clouage, inversé : la pièce précieuse est devant.'}},
 abzug:{de:'Abzugsangriff',en:'discovered attack',fr:'attaque à la découverte'},
 doppelschach:{de:'Doppelschach',en:'double check',fr:'échec double'},
 ablenkung:{de:'Ablenkung',en:'deflection',fr:'déviation'},
 hinlenkung:{de:'Hinlenkung',en:'decoy',fr:'attraction'},
 ueberlastung:{de:'Überlastung',en:'overloading',fr:'surcharge'},
 beseitigung:{de:'Beseitigung des Verteidigers',en:'removing the defender',fr:'élimination du défenseur'},
 verstellung:{de:'Verstellung',en:'interference',fr:'interception'},
 zwischenzug:{de:'Zwischenzug',en:'zwischenzug',fr:'coup intermédiaire'},
 zugzwang:{de:'Zugzwang',en:'zugzwang',fr:'zugzwang'},
 grundreihe:{de:'Grundreihenmatt',en:'back-rank mate',fr:'mat du couloir'},
 zwickmuehle:{de:'Zwickmühle',en:'windmill',fr:'moulin'},
 desperado:{de:'Desperado',en:'desperado',fr:'desperado'},
 roentgen:{de:'Röntgenangriff',en:'X-ray',fr:'attaque rayons X'},
 raeumung:{de:'Räumung',en:'clearance',fr:'dégagement'},
 untergrabung:{de:'Untergrabung',en:'undermining',fr:'sape'},
 gefangen:{de:'Gefangene Figur',en:'trapped piece',fr:'pièce piégée'},
 dauerschach:{de:'Dauerschach',en:'perpetual check',fr:'échec perpétuel'},
 patt:{de:'Patt',en:'stalemate',fr:'pat'},
 erstickt:{de:'Ersticktes Matt',en:'smothered mate',fr:'mat à l’étouffée'},
 opposition:{de:'Opposition',en:'opposition',fr:'opposition'},
 quadrat:{de:'Regel vom Quadrat',en:'rule of the square',fr:'règle du carré'},
 freibauer:{de:'Freibauer',en:'passed pawn',fr:'pion passé'},
 lucena:{de:'Lucena-Stellung',en:'Lucena position',fr:'position de Lucena'},
 philidor:{de:'Philidor-Stellung',en:'Philidor position',fr:'position de Philidor'},
 prophylaxe:{de:'Prophylaxe',en:'prophylaxis',fr:'prophylaxie'},
 rochade:{de:'Rochade',en:'castling',fr:'roque'},
 enpassant:{de:'En passant',en:'en passant',fr:'prise en passant'},
 umwandlung:{de:'Umwandlung',en:'promotion',fr:'promotion'},
 schach:{de:'Schach',en:'check',fr:'échec'},
 matt:{de:'Schachmatt',en:'checkmate',fr:'échec et mat'},
 remis:{de:'Remis',en:'draw',fr:'nulle'},
 aufgabe:{de:'aufgeben',en:'to resign',fr:'abandonner'},
 luft:{de:'Luft',en:'luft',fr:'luft'},
 fingerfehler:{de:'Fingerfehler',en:'fingerfehler',fr:'fingerfehler'},
 laeuferpaar:{de:'Läuferpaar',en:'bishop pair',fr:'paire de fous'},
 vorposten:{de:'Vorposten',en:'outpost',fr:'avant-poste'},
 qualitaet:{de:'Qualität',en:'the exchange',fr:'la qualité'},
 festung:{de:'Festung',en:'fortress',fr:'forteresse'},
 tempo:{de:'Tempo',en:'tempo',fr:'temps'},
 entwicklung:{de:'Entwicklung',en:'development',fr:'développement'},
 zentrum:{de:'Zentrum',en:'the centre',fr:'le centre'},
 isolani:{de:'Isolani',en:'isolated pawn',fr:'pion isolé'},
 doppelbauer:{de:'Doppelbauer',en:'doubled pawns',fr:'pions doublés'}};

/* Die deutschen Lehnwoerter, die das Schach weltweit benutzt. Sie
   gehoeren zum Sprachunterricht dieser App: ein Kind, das «Zugzwang»
   sagt, sagt in jeder Sprache dasselbe. */
const SCH_LEHNWORT=[
 {w:'Zugzwang',de:'Jeder Zug verschlechtert die eigene Stellung — aber ziehen muss man.',
  en:'Every move worsens your position — and you must move.',
  fr:'Chaque coup aggrave la position — mais il faut jouer.'},
 {w:'Zwischenzug',de:'Ein Zug, der sich zwischen Schlag und Rückschlag drängt.',
  en:'A move squeezed in before the expected recapture.',
  fr:'Un coup glissé avant la reprise attendue.'},
 {w:'Luft',de:'Ein Fluchtfeld für den König, meist mit h3 oder h6 geschaffen.',
  en:'A flight square for the king, usually made with h3 or h6.',
  fr:'Une case de fuite pour le roi.'},
 {w:'Fingerfehler',de:'Ein Zug, der aus Versehen auf dem Brett landet.',
  en:'A move played by accident.',fr:'Un coup joué par mégarde.'},
 {w:'Patzer',de:'Ein schwacher Spieler.',en:'A weak player.',fr:'Un joueur faible.'},
 {w:'Kiebitz',de:'Ein Zuschauer, der dreinredet.',en:'An onlooker who comments.',
  fr:'Un spectateur qui commente.'}];

/* ---- Die Eroeffnungsgrundsaetze ----
   Keine Theorie, Grundsaetze. Unter etwa 1200 bis 1400 sind sich die
   Trainer darin einig. */
const SCH_EROEFFNUNG_REGELN=[
 {de:'Nimm das Zentrum mit einem Bauern.',en:'Take the centre with a pawn.',
  fr:'Prends le centre avec un pion.'},
 {de:'Entwickle Springer und Läufer, bevor Du dieselbe Figur zweimal ziehst.',
  en:'Develop knights and bishops before moving the same piece twice.',
  fr:'Développe cavaliers et fous avant de rejouer la même pièce.'},
 {de:'Rochiere früh.',en:'Castle early.',fr:'Roque tôt.'},
 {de:'Hol die Dame nicht zu früh heraus.',en:'Do not bring the queen out early.',
  fr:'Ne sors pas la dame trop tôt.'},
 {de:'Verbinde die Türme.',en:'Connect the rooks.',fr:'Relie les tours.'},
 {de:'Nimm keinen Bauern, wenn es die Entwicklung kostet.',
  en:'Do not take a pawn at the cost of development.',
  fr:'Ne prends pas un pion au prix du développement.'}];

/* ---- Die Endspielfolge ----
   Capablanca beginnt in «Chess Fundamentals» mit den einfachen Matts,
   Silman ordnet sein Endspielbuch nach Spielstaerke. Die Reihenfolge
   hier ist die Schnittmenge beider mit der Stappenmethode. */
const SCH_ENDSPIELE=[
 {id:'kdk',stufe:1,de:'Matt mit Dame',en:'Mate with the queen',fr:'Mat avec la dame',
  fen:'4k3/8/8/8/8/8/8/3QK3 w - - 0 1'},
 {id:'ktk',stufe:1,de:'Matt mit Turm',en:'Mate with the rook',fr:'Mat avec la tour',
  fen:'4k3/8/8/8/8/8/8/R3K3 w - - 0 1'},
 {id:'zweitürme',stufe:1,de:'Treppenmatt mit zwei Türmen',en:'Ladder mate with two rooks',
  fr:'Mat de l’escalier',fen:'4k3/8/8/8/8/8/8/R3K2R w - - 0 1'},
 {id:'kbk',stufe:2,de:'König und Bauer gegen König',en:'King and pawn versus king',
  fr:'Roi et pion contre roi',fen:'8/8/8/4k3/8/4P3/4K3/8 w - - 0 1'},
 {id:'quadrat',stufe:2,de:'Die Regel vom Quadrat',en:'The rule of the square',
  fr:'La règle du carré',fen:'8/8/8/8/8/k7/4P3/4K3 w - - 0 1'},
 {id:'opposition',stufe:2,de:'Die Opposition',en:'The opposition',fr:'L’opposition',
  fen:'8/8/8/3k4/8/3K4/3P4/8 w - - 0 1'},
 {id:'lucena',stufe:4,de:'Die Lucena-Stellung',en:'The Lucena position',
  fr:'La position de Lucena',fen:'1K6/1P1k4/8/8/8/8/r7/2R5 w - - 0 1'},
 {id:'philidor',stufe:4,de:'Die Philidor-Stellung',en:'The Philidor position',
  fr:'La position de Philidor',fen:'8/8/4k3/8/R3P3/8/3K4/5r2 b - - 0 1'},
 {id:'zweilaeufer',stufe:5,de:'Matt mit zwei Läufern',en:'Mate with two bishops',
  fr:'Mat avec deux fous',fen:'4k3/8/8/8/8/8/8/2B1KB2 w - - 0 1'},
 {id:'falscherturmbauer',stufe:5,de:'Der falsche Turmbauer',en:'The wrong rook pawn',
  fr:'Le mauvais pion tour',fen:'7k/8/8/8/8/8/6PB/6K1 w - - 0 1'}];

/* ---- Fallen ----
   Zwei Koerbe. Die einen werden gelehrt, weil sie ein Motiv tragen,
   das in richtigen Partien wiederkehrt. Die anderen werden nur
   abgewehrt: sie wirken gegen schwache Gegner und gewoehnen das Kind
   an das Spiel auf den einen Trick. */
const SCH_FALLEN=[
 {id:'schaefermatt',lehren:true,stufe:1,
  n:{de:'Schäfermatt',en:'Scholar’s Mate',fr:'Mat du berger'},
  zuege:'e4 e5 Lc4 Lc5 Dh5 Sf6 Dxf7#',
  lehre:{de:'Wird nicht gespielt, sondern abgewehrt: mit Dh4 oder Sf6 vor Dh5 fällt der Angriff in sich zusammen.',
   en:'Not to be played but to be defended: …Qe7 or …g6 and the attack collapses.',
   fr:'À parer, pas à jouer.'}},
 {id:'narrenmatt',lehren:true,stufe:1,
  n:{de:'Narrenmatt',en:'Fool’s Mate',fr:'Mat du sot'},
  zuege:'f3 e5 g4 Dh4#',
  lehre:{de:'Das kürzeste Matt. Es zeigt, was f3 und g4 mit der eigenen Königsstellung anrichten.',
   en:'The shortest mate. It shows what f3 and g4 do to your own king.',
   fr:'Le mat le plus court.'}},
 {id:'legal',lehren:true,stufe:3,
  n:{de:'Légals Matt',en:'Légal’s Mate',fr:'Mat de Légal'},
  zuege:'e4 e5 Sf3 d6 Lc4 Lg4 Sc3 g6 Sxe5 Lxd1 Lxf7+ Ke7 Sd5#',
  lehre:{de:'Eine Fesselung an die Dame ist nicht absolut. Wer das weiss, prüft jede Fesselung nach.',
   en:'A pin against the queen is not absolute. Knowing that, you check every pin.',
   fr:'Un clouage sur la dame n’est pas absolu.'}},
 {id:'erstickt',lehren:true,stufe:3,
  n:{de:'Ersticktes Matt',en:'Smothered mate',fr:'Mat à l’étouffée'},
  zuege:'',
  lehre:{de:'Philidors Vermächtnis: Dame opfern, damit der Springer mattsetzt. Das Muster kommt in richtigen Partien vor.',
   en:'Philidor’s legacy: sacrifice the queen so the knight mates.',
   fr:'Le legs de Philidor.'}},
 {id:'elefant',lehren:true,stufe:4,
  n:{de:'Elefantenfalle',en:'Elephant Trap',fr:'Piège de l’éléphant'},
  zuege:'d4 d5 c4 e6 Sc3 Sf6 Lg5 Sbd7 cxd5 exd5 Sxd5 Sxd5 Lxd8 Lb4+',
  lehre:{de:'Sie entsteht aus einer gesunden Eröffnung, dem abgelehnten Damengambit.',
   en:'It comes out of a sound opening, the Queen’s Gambit Declined.',
   fr:'Elle vient d’une ouverture saine.'}},
 {id:'noah',lehren:true,stufe:4,
  n:{de:'Arche-Noah-Falle',en:'Noah’s Ark Trap',fr:'Piège de l’arche de Noé'},
  zuege:'e4 e5 Sf3 Sc6 Lb5 a6 La4 d6 d4 b5 Lb3 Sxd4 Sxd4 exd4 Dxd4 c5 Dd5 Le6 Dc6+ Ld7 Dd5 c4',
  lehre:{de:'Drei Bauern fangen einen Läufer. Es lohnt sich, auf Fluchtfelder zu achten.',
   en:'Three pawns trap a bishop. Watch the escape squares.',
   fr:'Trois pions piègent un fou.'}},
 {id:'leberwurst',lehren:true,stufe:4,
  n:{de:'Fegatello (Leberwurstangriff)',en:'Fried Liver Attack',fr:'Attaque Fegatello'},
  zuege:'e4 e5 Sf3 Sc6 Lc4 Sf6 Sg5 d5 exd5 Sxd5 Sxf7',
  lehre:{de:'Das Feld f7 ist die Schwäche jeder Anfangsstellung. Mit 4…Lc5 oder 5…Sa5 sieht die Sache anders aus.',
   en:'f7 is the weakness of every starting position. With 4…Bc5 or 5…Na5 it is a different story.',
   fr:'f7 est la faiblesse de toute position de départ.'}},
 {id:'schilling',lehren:false,stufe:4,
  n:{de:'Blackburne-Schilling-Gambit',en:'Blackburne Shilling Gambit',fr:'Gambit Blackburne'},
  zuege:'e4 e5 Sf3 Sc6 Lc4 Sd4',
  lehre:{de:'Objektiv schlecht. Nur abwehren lernen: 4.Sxe5 Dg5 5.Sxf7 Dxg2 6.Tf1 Dxe4+ 7.Le2 — und Weiss steht auf Gewinn.',
   en:'Objectively bad. Learn only the refutation.',
   fr:'Objectivement mauvais. N’apprendre que la réfutation.'}},
 {id:'englund',lehren:false,stufe:4,
  n:{de:'Englund-Gambit-Falle',en:'Englund Gambit trap',fr:'Piège du gambit Englund'},
  zuege:'d4 e5 dxe5 Sc6 Sf3 De7 Lf4 Db4+',
  lehre:{de:'Spekulation auf einen Fehler. Abwehren, nicht spielen.',
   en:'A bet on a mistake. Defend it, do not play it.',
   fr:'Un pari sur une erreur.'}},
 {id:'angelrute',lehren:false,stufe:4,
  n:{de:'Angelrute',en:'Fishing Pole',fr:'Canne à pêche'},
  zuege:'e4 e5 Sf3 Sc6 Lb5 Sf6 0-0 Sg4',
  lehre:{de:'Wirkt gegen schwache Gegner und gewöhnt an das Spiel auf den einen Trick.',
   en:'Works against weak opponents and trains hope chess.',
   fr:'Ne marche que contre des adversaires faibles.'}}];

/* ---- Zeitkontrollen ----
   Die FIDE-Regeln rechnen Grundzeit plus 60 mal Inkrement. Blitz bis
   10 Minuten, Schnellschach ueber 10 und unter 60, klassisch ab 60.
   Lichess und Chess.com rechnen anders; 10+0 ist dort Schnellschach
   und bei der FIDE Blitz. */
const SCH_ZEITEN=[
 {id:'ohne',grund:0,inkr:0,n:{de:'Ohne Uhr',en:'No clock',fr:'Sans pendule'},abStufe:0},
 {id:'25+10',grund:25,inkr:10,n:{de:'25 Minuten + 10 Sekunden',en:'25 min + 10 s',fr:'25 min + 10 s'},abStufe:2},
 {id:'15+10',grund:15,inkr:10,n:{de:'15 Minuten + 10 Sekunden',en:'15 min + 10 s',fr:'15 min + 10 s'},abStufe:2},
 {id:'10+5', grund:10,inkr:5, n:{de:'10 Minuten + 5 Sekunden',en:'10 min + 5 s',fr:'10 min + 5 s'},abStufe:4},
 {id:'5+3',  grund:5, inkr:3, n:{de:'5 Minuten + 3 Sekunden',en:'5 min + 3 s',fr:'5 min + 3 s'},abStufe:6},
 {id:'3+2',  grund:3, inkr:2, n:{de:'3 Minuten + 2 Sekunden',en:'3 min + 2 s',fr:'3 min + 2 s'},abStufe:6}];
function schZeitArt(grund,inkr,spr){
 /* Die FIDE-Einteilung, mit der Formel aus den Regeln. */
 const m=grund+inkr*60/60;
 const X=(d,e,f)=>({de:d,en:e,fr:f}[spr]||d);
 if(m<=10)return X('Blitz','Blitz','Blitz');
 if(m<60)return X('Schnellschach','Rapid','Cadence rapide');
 return X('Klassisch','Classical','Cadence classique');}

/* ---- Das Buchstabenalphabet ----
   Anhang D der FIDE-Regeln, fuer sehbehinderte Spieler. Es ist deutsch
   gebildet und darum fuer diese Familie ohnehin das richtige. */
const SCH_BUCHSTABEN={a:'Anna',b:'Bella',c:'Cesar',d:'David',
 e:'Eva',f:'Felix',g:'Gustav',h:'Hector'};
