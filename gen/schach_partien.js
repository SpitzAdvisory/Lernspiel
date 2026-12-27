/* ============================================================
   SPITZ Lernen — Schach: Partien, Spielerporträts, Strategie
   ============================================================
   Die Zugfolgen sind Tatsachen und stammen aus den ueblichen
   Partiensammlungen; jede wird beim Aufbau der App durch die
   Regel-Engine gespielt, und was nicht durchlaeuft, kommt nicht
   hinein. Die Erklaerungen sind selbst geschrieben, nirgends
   abgeschrieben.

   Zur Psychologie, weil die Frage ausdruecklich gestellt wurde: der
   Spielstil dieser Spieler ist dokumentiert und unbestritten. Nicht
   belegt ist der Schritt von dort zur Persoenlichkeit. Eine geprueft
   Korrelation zwischen Persoenlichkeitsmerkmalen und Spielstil gibt es
   nicht; was es gibt, ist Biografie. Die Portraets sagen darum, wie
   jemand spielte und was er darueber schrieb, und nennen alles
   Weitere als Zuschreibung. Was dagegen am Brett messbar ist und
   hierher gehoert: Gegnerwahl der Eroeffnung, Risiko nach Turnierstand,
   Verhalten in Zeitnot. */

const SCH_SPIELER=[
 {id:'morphy',n:'Paul Morphy',jahre:'1837–1884',land:'USA',
  stil:{de:'Entwicklung über alles. Morphy brachte in offenen Stellungen jede Figur ins Spiel und öffnete Linien, bevor der Gegner fertig war.',
   en:'Development above all. Morphy brought every piece into play and opened lines before the opponent was ready.',
   fr:'Le développement avant tout.'},
  lehre:{de:'Das erste Vorbild für jedes Kind: wer schneller entwickelt, greift zuerst an.',
   en:'The first model for any child: develop faster, attack first.',
   fr:'Le premier modèle pour un enfant.'},
  eroeffnung:'Italienisch, Evans-Gambit',stufe:2},
 {id:'anderssen',n:'Adolf Anderssen',jahre:'1818–1879',land:'Deutschland',
  stil:{de:'Das Opferspiel der Romantik. Anderssen gab Material für offene Linien gegen den König und rechnete dabei weiter als seine Zeitgenossen.',
   en:'The sacrificial play of the romantic era, with calculation deeper than his contemporaries.',
   fr:'Le jeu de sacrifice romantique.'},
  lehre:{de:'Material ist nicht alles. Zwei Türme nützen nichts, wenn sie in der Ecke stehen.',
   en:'Material is not everything. Two rooks are worth nothing in the corner.',
   fr:'Le matériel n’est pas tout.'},
  eroeffnung:'Königsgambit',stufe:3},
 {id:'steinitz',n:'Wilhelm Steinitz',jahre:'1836–1900',land:'Österreich/USA',
  stil:{de:'Der erste, der Stellungsmerkmale benannte: Bauernstruktur, schwache Felder, Läuferpaar. Er verteidigte Stellungen, die andere aufgegeben hätten.',
   en:'The first to name positional features: pawn structure, weak squares, the bishop pair.',
   fr:'Le premier à nommer les éléments positionnels.'},
  lehre:{de:'Angreifen darf nur, wer einen Vorteil hat. Ohne Vorteil folgt der Rückschlag.',
   en:'Only the side with an advantage may attack.',
   fr:'Seul celui qui a un avantage peut attaquer.'},
  eroeffnung:'Spanisch',stufe:4},
 {id:'lasker',n:'Emanuel Lasker',jahre:'1868–1941',land:'Deutschland',
  stil:{de:'Lasker spielte gegen den Menschen, nicht nur gegen die Stellung: er wählte Fortsetzungen, die dem jeweiligen Gegner unangenehm waren. Das ist bei ihm belegt und nicht Zuschreibung — er war Mathematiker und hat über diese Denkweise geschrieben.',
   en:'Lasker played the opponent as well as the position, choosing continuations that were uncomfortable for that particular person.',
   fr:'Lasker jouait l’adversaire autant que la position.'},
  lehre:{de:'Die Stellung auf dem Brett ist nicht die ganze Partie. Am Brett sitzt jemand.',
   en:'The position is not the whole game. Someone is sitting there.',
   fr:'La position n’est pas toute la partie.'},
  eroeffnung:'Spanisch, Damengambit',stufe:5},
 {id:'capablanca',n:'José Raúl Capablanca',jahre:'1888–1942',land:'Kuba',
  stil:{de:'Einfachheit. Capablanca tauschte in Stellungen ab, die er technisch beherrschte, und gewann Endspiele, die andere für remis hielten.',
   en:'Simplicity. He exchanged into positions he could win by technique.',
   fr:'La simplicité.'},
  lehre:{de:'Er empfahl, mit den Endspielen anzufangen — in «Chess Fundamentals» stehen die einfachen Matts auf den ersten Seiten.',
   en:'He recommended starting with endgames; the simple mates open Chess Fundamentals.',
   fr:'Il recommandait de commencer par les finales.'},
  eroeffnung:'Damengambit',stufe:4},
 {id:'nimzowitsch',n:'Aaron Nimzowitsch',jahre:'1886–1935',land:'Lettland/Dänemark',
  stil:{de:'Das Zentrum beherrschen, ohne es zu besetzen. Blockade, Überdeckung, Prophylaxe — er gab diesen Dingen ihre Namen.',
   en:'Control the centre without occupying it. Blockade, overprotection, prophylaxis.',
   fr:'Contrôler le centre sans l’occuper.'},
  lehre:{de:'Ein Bauer in der Mitte ist nicht automatisch stark. Er kann auch ein Ziel sein.',
   en:'A pawn in the centre is not automatically strong; it can be a target.',
   fr:'Un pion au centre peut être une cible.'},
  eroeffnung:'Nimzoindisch',stufe:5},
 {id:'tal',n:'Michail Tal',jahre:'1936–1992',land:'Lettland/UdSSR',
  stil:{de:'Opfer, die sich nicht bis zum Ende ausrechnen lassen. Tal nahm die Unklarheit in Kauf, weil der Gegner am Brett dieselbe Unklarheit lösen musste — unter der Uhr.',
   en:'Sacrifices that cannot be calculated to the end. He accepted the murk because the opponent had to solve it too, on the clock.',
   fr:'Des sacrifices incalculables jusqu’au bout.'},
  lehre:{de:'Das ist die Stelle, an der Strategie und Psychologie sich wirklich berühren: nicht als Charaktertyp, sondern als Rechnung über den Gegner und seine Zeit.',
   en:'This is where strategy and psychology actually meet: not as a character type, but as a calculation about the opponent and his clock.',
   fr:'C’est là que stratégie et psychologie se rejoignent.'},
  eroeffnung:'Sizilianisch, Königsindisch',stufe:5},
 {id:'petrosjan',n:'Tigran Petrosjan',jahre:'1929–1984',land:'Armenien/UdSSR',
  stil:{de:'Prophylaxe. Petrosjan verhinderte den gegnerischen Plan, bevor er entstand, und gab dafür Material, wenn es sein musste — das Qualitätsopfer ist sein Markenzeichen.',
   en:'Prophylaxis. He prevented the opponent’s plan before it existed, giving material when needed.',
   fr:'La prophylaxie.'},
  lehre:{de:'Die stärkste Frage am Brett lautet nicht «was will ich», sondern «was will mein Gegner».',
   en:'The strongest question is not what do I want, but what does my opponent want.',
   fr:'La meilleure question : que veut mon adversaire ?'},
  eroeffnung:'Caro-Kann, Königsindisch',stufe:5},
 {id:'fischer',n:'Bobby Fischer',jahre:'1943–2008',land:'USA',
  stil:{de:'Klarheit und Genauigkeit. Fischer spielte ein enges Repertoire bis in die Tiefe und verwertete kleine Vorteile ohne Nachlassen.',
   en:'Clarity and precision, a narrow repertoire played to great depth.',
   fr:'Clarté et précision.'},
  lehre:{de:'Ein kleines Repertoire, gut gekonnt, schlägt ein grosses, halb gekonntes.',
   en:'A small repertoire known well beats a large one known badly.',
   fr:'Un petit répertoire bien su vaut mieux qu’un grand mal su.'},
  eroeffnung:'Spanisch, Sizilianisch Najdorf',stufe:5},
 {id:'karpow',n:'Anatoli Karpow',jahre:'*1951',land:'UdSSR/Russland',
  stil:{de:'Der Würgegriff. Karpow nahm dem Gegner Feld um Feld, ohne je ein Risiko einzugehen, bis nichts mehr ging.',
   en:'The squeeze. He took square after square without risk until nothing worked any more.',
   fr:'L’étau.'},
  lehre:{de:'Man gewinnt auch ohne Angriff: indem man dem Gegner jeden Plan nimmt.',
   en:'You can win without attacking, by taking away every plan.',
   fr:'On gagne aussi sans attaquer.'},
  eroeffnung:'Spanisch, Caro-Kann',stufe:6},
 {id:'kasparow',n:'Garri Kasparow',jahre:'*1963',land:'UdSSR/Russland',
  stil:{de:'Vorbereitung und Dynamik. Kasparow brachte Neuerungen aus der häuslichen Arbeit mit und spielte Stellungen, in denen die Initiative mehr wog als die Struktur.',
   en:'Preparation and dynamism; home novelties and positions where initiative outweighed structure.',
   fr:'Préparation et dynamisme.'},
  lehre:{de:'Vorbereitung ist Teil der Partie. Sie beginnt vor dem ersten Zug.',
   en:'Preparation is part of the game. It starts before the first move.',
   fr:'La préparation fait partie de la partie.'},
  eroeffnung:'Sizilianisch Najdorf, Königsindisch',stufe:6},
 {id:'tartakower',n:'Savielly Tartakower',jahre:'1887–1956',land:'Polen/Frankreich',
  stil:{de:'Erfinderisch und unorthodox. Von ihm stammt der Name der Orang-Utan-Eröffnung 1.b4: er hatte in New York 1924 am Tag zuvor den Bronx Zoo besucht und schrieb den Zug dem dortigen Orang-Utan zu. Seine Partie damit gegen Géza Maróczy endete remis. Den Namen des Tieres geben die meisten Quellen mit «Susan» an; das ist nicht gegen eine Primärquelle geprüft.',
   en:'Inventive and unorthodox. He named the Orangutan Opening 1.b4 after a visit to the Bronx Zoo at New York 1924.',
   fr:'Inventif et non orthodoxe. Il a donné son nom à l’ouverture Orang-outan 1.b4.'},
  lehre:{de:'Auch ein Randzug kann eine Idee tragen. Als Repertoire für ein Kind taugt 1.b4 trotzdem nicht: es lernt dabei die offenen Stellungen nicht.',
   en:'Even a flank move can carry an idea. It is still no repertoire for a child.',
   fr:'Même un coup d’aile peut porter une idée.'},
  eroeffnung:'Orang-Utan 1.b4',stufe:6}];

/* Die Partien. `s` ist der Spieler, dem sie zugeordnet ist. */
const SCH_PARTIEN=[
 {id:'oper',s:'morphy',jahr:1858,ort:'Paris',
  weiss:'Paul Morphy',schwarz:'Herzog von Braunschweig und Graf Isouard',
  n:{de:'Die Opernpartie',en:'The Opera Game',fr:'La partie de l’Opéra'},
  zuege:'e4 e5 Sf3 d6 d4 Lg4 dxe5 Lxf3 Dxf3 dxe5 Lc4 Sf6 Db3 De7 Sc3 c6 Lg5 b5 Sxb5 cxb5 Lxb5+ Sbd7 O-O-O Td8 Txd7 Txd7 Td1 De6 Lxd7+ Sxd7 Db8+ Sxb8 Td8#',
  worauf:{de:'Jeder weisse Zug bringt eine Figur ins Spiel oder öffnet eine Linie. Am Ende stehen alle weissen Figuren, und Schwarz hat die Dame und zwei Türme ungerührt zu Hause.',
   en:'Every white move develops or opens a line. At the end White has everything out and Black has queen and both rooks still at home.',
   fr:'Chaque coup blanc développe ou ouvre une ligne.'},
  stufe:2,thema:'entwicklung'},
 {id:'unsterblich',s:'anderssen',jahr:1851,ort:'London',
  weiss:'Adolf Anderssen',schwarz:'Lionel Kieseritzky',
  n:{de:'Die Unsterbliche Partie',en:'The Immortal Game',fr:'La partie immortelle'},
  zuege:'e4 e5 f4 exf4 Lc4 Dh4+ Kf1 b5 Lxb5 Sf6 Sf3 Dh6 d3 Sh5 Sh4 Dg5 Sf5 c6 g4 Sf6 Tg1 cxb5 h4 Dg6 h5 Dg5 Df3 Sg8 Lxf4 Df6 Sc3 Lc5 Sd5 Dxb2 Ld6 Lxg1 e5 Dxa1+ Ke2 Sa6 Sxg7+ Kd8 Df6+ Sxf6 Le7#',
  worauf:{de:'Weiss gibt beide Türme und die Dame und setzt mit drei Leichtfiguren matt. Das Material zählt nicht, solange die gegnerischen Figuren nicht mitspielen.',
   en:'White gives both rooks and the queen and mates with three minor pieces.',
   fr:'Les Blancs donnent les deux tours et la dame.'},
  stufe:3,thema:'opfer'},
 {id:'immergruen',s:'anderssen',jahr:1852,ort:'Berlin',
  weiss:'Adolf Anderssen',schwarz:'Jean Dufresne',
  n:{de:'Die Immergrüne Partie',en:'The Evergreen Game',fr:'La partie toujours verte'},
  zuege:'e4 e5 Sf3 Sc6 Lc4 Lc5 b4 Lxb4 c3 La5 d4 exd4 O-O d3 Db3 Df6 e5 Dg6 Te1 Sge7 La3 b5 Dxb5 Tb8 Da4 Lb6 Sbd2 Lb7 Se4 Df5 Lxd3 Dh5 Sf6+ gxf6 exf6 Tg8 Tad1 Dxf3 Txe7+ Sxe7 Dxd7+ Kxd7 Lf5+ Ke8 Ld7+ Kf8 Lxe7#',
  worauf:{de:'Das Damenopfer auf d7 zieht den König ins Feuer. Die Pointe steht drei Züge später.',
   en:'The queen sacrifice on d7 drags the king into the open.',
   fr:'Le sacrifice de dame attire le roi.'},
  stufe:4,thema:'hinlenkung'},
 {id:'jahrhundert',s:'fischer',jahr:1956,ort:'New York',
  weiss:'Donald Byrne',schwarz:'Robert James Fischer',
  n:{de:'Die Partie des Jahrhunderts',en:'The Game of the Century',fr:'La partie du siècle'},
  zuege:'Sf3 Sf6 c4 g6 Sc3 Lg7 d4 O-O Lf4 d5 Db3 dxc4 Dxc4 c6 e4 Sbd7 Td1 Sb6 Dc5 Lg4 Lg5 Sa4 Da3 Sxc3 bxc3 Sxe4 Lxe7 Db6 Lc4 Sxc3 Lc5 Tfe8+ Kf1 Le6 Lxb6 Lxc4+ Kg1 Se2+ Kf1 Sxd4+ Kg1 Se2+ Kf1 Sc3+ Kg1 axb6 Db4 Ta4 Dxb6 Sxd1 h3 Txa2 Kh2 Sxf2 Te1 Txe1 Dd8+ Lf8 Sxe1 Ld5 Sf3 Se4 Db8 b5 h4 h5 Se5 Kg7 Kg1 Lc5+ Kf1 Sg3+ Ke1 Lb4+ Kd1 Lb3+ Kc1 Se2+ Kb1 Sc3+ Kc1 Tc2#',
  worauf:{de:'Fischer war dreizehn. Er gibt die Dame und holt dafür drei Leichtfiguren und einen Angriff, der nie aufhört. Der Zug Le6 im 17. Zug ist der berühmte.',
   en:'Fischer was thirteen. He gives the queen for three minor pieces and an attack that never stops.',
   fr:'Fischer avait treize ans.'},
  stufe:5,thema:'opfer'},
 {id:'orangutan',s:'tartakower',jahr:1924,ort:'New York',
  weiss:'Savielly Tartakower',schwarz:'Géza Maróczy',
  n:{de:'Die Orang-Utan-Partie',en:'The Orangutan Game',fr:'La partie de l’Orang-outan'},
  zuege:'b4 e6 Lb2 Sf6 a3 c5 bxc5 Lxc5 e3 O-O c4 Sc6 Sf3 b6 d4 Le7 Le2 Lb7 O-O Tc8',
  worauf:{de:'Der Namenszug 1.b4 und die ersten zwanzig Halbzüge. Der Läufer auf b2 schaut auf die lange Diagonale — das ist die Idee, und nicht der Bauer am Rand.',
   en:'The naming move 1.b4 and the first twenty plies. The bishop on b2 looks down the long diagonal.',
   fr:'Le coup qui a donné le nom et les vingt premiers demi-coups.'},
  stufe:6,thema:'eroeffnung',teil:true}];

/* ---- Strategietraining ----
   Dieselbe Stellung, zwei benannte Plaene. Das Kind waehlt den Plan
   und zieht danach; bewertet wird, ob der Zug dem gewaehlten Plan
   dient, und erst danach, ob er gut ist. So wird Strategie geuebt und
   nicht Zugsuche.

   Die Stellungen sind eigens aufgebaut, nicht aus Partien entnommen,
   damit beide Plaene wirklich moeglich sind. */
const SCH_PLANSPIEL=[
 {id:'angriff-oder-struktur',
  fen:'r1bq1rk1/ppp2ppp/2n2n2/2bpp3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 8',
  frage:{de:'Zwei Pläne stehen offen. Wähle, bevor Du ziehst.',
   en:'Two plans are open. Choose before you move.',fr:'Deux plans. Choisis avant de jouer.'},
  plaene:[
   {id:'tal',spieler:'tal',n:{de:'Wie Tal: öffnen und angreifen',en:'Like Tal: open and attack',fr:'Comme Tal : ouvrir et attaquer'},
    zeichen:['exd5','Sg5','d4','Sxe5'],
    text:{de:'Linien öffnen, die Figuren auf den König richten, Unklarheit in Kauf nehmen.',
     en:'Open lines, point the pieces at the king, accept the murk.',
     fr:'Ouvrir des lignes et viser le roi.'}},
   {id:'karpow',spieler:'karpow',n:{de:'Wie Karpow: festhalten und einengen',en:'Like Karpow: hold and squeeze',fr:'Comme Karpov : tenir et étouffer'},
    zeichen:['Lb3','h3','Te1','a4','Sa4'],
    text:{de:'Die Spannung halten, dem Gegner Felder nehmen, nichts riskieren.',
     en:'Keep the tension, take squares away, risk nothing.',
     fr:'Garder la tension, prendre des cases.'}}]},
 {id:'tausch-oder-druck',
  fen:'r2q1rk1/pp2bppp/2n1pn2/3p4/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 0 10',
  frage:{de:'Abtauschen oder Druck aufbauen?',en:'Exchange or build pressure?',fr:'Échanger ou accentuer la pression ?'},
  plaene:[
   {id:'capablanca',spieler:'capablanca',n:{de:'Wie Capablanca: vereinfachen',en:'Like Capablanca: simplify',fr:'Comme Capablanca : simplifier'},
    zeichen:['Sb5','Se5','Sxe7','Lb5'],
    text:{de:'In ein Endspiel tauschen, das man technisch beherrscht.',
     en:'Exchange into an endgame you can win by technique.',
     fr:'Échanger vers une finale maîtrisée.'}},
   {id:'petrosjan',spieler:'petrosjan',n:{de:'Wie Petrosjan: zuerst verhindern',en:'Like Petrosjan: prevent first',fr:'Comme Petrossian : empêcher d’abord'},
    zeichen:['h3','a3','Te1','b3','Ld2'],
    text:{de:'Erst dem Gegner den Plan nehmen, dann an den eigenen denken.',
     en:'First take away the opponent’s plan, then think of your own.',
     fr:'D’abord ôter son plan à l’adversaire.'}}]}];

/* Ein Zug dient einem Plan, wenn er in dessen Zeichenliste steht. Die
   Liste wird in SAN gefuehrt, deutsch, und beim Pruefen in jede
   Sprache uebersetzt. */
function schPlanTreffer(S,zug,plan,spr){
 const san=schSan(S,zug,'de').replace(/[+#]/g,'');
 return plan.zeichen.some(z=>z.replace(/[+#]/g,'')===san);}
