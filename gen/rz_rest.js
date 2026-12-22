
/* ---- Allgemeinwissen: Die Karte und ihre Grenzen ----
   Urs hat ausdrücklich verlangt, dass die App diese Dinge erklaert statt
   sie zu verschweigen: warum die Meridiane auf der Weltkarte gebogen
   sind, und wie genau eine Karte ueberhaupt sein kann. */
rztopic('rz-karten',0,['Karten und ihre Grenzen','Maps and their limits','Les cartes et leurs limites'],
 ['Eine Kugel lässt sich nicht ohne Verzerrung auf ein flaches Blatt bringen. Jede Karte verzerrt also, und die Frage ist nur, was sie dafür richtig hält. Die Weltkarte in dieser App ist flächentreu: jedes Land erscheint im richtigen Grössenverhältnis, dafür sind die Meridiane gebogen. Auf einer Mercatorkarte sind die Meridiane gerade, dafür wird Grönland so gross wie Afrika gezeichnet, obwohl Afrika rund vierzehnmal grösser ist. Die Koordinaten dieser App sind auf etwa 0,07° genau, das sind wenige Kilometer; auf der Schweizkarte bis auf rund eine Bogenminute.'+rzzusatz,
  'A sphere cannot be laid flat without distortion. Every map distorts, and the only question is what it chooses to keep right. The world map in this app is equal-area: every country appears at the right relative size, and in exchange the meridians are curved. On a Mercator map the meridians are straight, but Greenland is drawn as large as Africa, although Africa is about fourteen times bigger. The coordinates in this app are accurate to about 0.07°, a few kilometres; on the map of Switzerland to about one minute of arc.'+rzzusatz,
  'Une sphère ne se met pas à plat sans déformation. Cette carte du monde conserve les surfaces ; en échange, les méridiens sont courbes.'+rzzusatz],
 lv=>{
  const F=[
   [X('Warum sind die Meridiane auf der Weltkarte dieser App gebogen?','Why are the meridians curved on this app’s world map?','Pourquoi les méridiens de cette carte sont-ils courbes ?'),
    X('Die Karte ist flächentreu; dafür müssen die Meridiane gebogen sein.',
     'The map is equal-area; the meridians have to curve for that.',
     'La carte conserve les surfaces ; les méridiens doivent donc se courber.'),
    [X('Die Karte ist falsch gezeichnet.','The map is drawn wrongly.','La carte est mal dessinée.'),
     X('Die Erde ist keine Kugel.','The Earth is not a sphere.','La Terre n’est pas une sphère.'),
     X('Die Meridiane sind in Wirklichkeit gebogen.','The meridians really are curved.','Les méridiens sont vraiment courbes.')]],
   [X('Was kann keine einzige Weltkarte?','What can no world map do?','Qu’aucune carte du monde ne peut faire ?'),
    X('Flächen, Winkel und Entfernungen gleichzeitig richtig wiedergeben.',
     'Show areas, angles and distances all correctly at once.',
     'Rendre à la fois les surfaces, les angles et les distances.'),
    [X('Die Länder farbig darstellen.','Show the countries in colour.','Colorer les pays.'),
     X('Den Äquator einzeichnen.','Draw the equator.','Tracer l’équateur.'),
     X('Mehr als hundert Länder zeigen.','Show more than a hundred countries.','Montrer plus de cent pays.')]],
   [X('Auf einer Mercatorkarte wirkt Grönland so gross wie Afrika. Was stimmt?',
     'On a Mercator map Greenland looks as big as Africa. What is true?',
     'Sur une carte de Mercator, le Groenland paraît aussi grand que l’Afrique. Qu’en est-il ?'),
    X('Afrika ist in Wirklichkeit rund vierzehnmal grösser.','Africa is really about fourteen times bigger.','L’Afrique est environ quatorze fois plus grande.'),
    [X('Die beiden sind wirklich gleich gross.','The two really are the same size.','Les deux sont vraiment égaux.'),
     X('Grönland ist in Wirklichkeit grösser.','Greenland is really bigger.','Le Groenland est vraiment plus grand.'),
     X('Das hängt von der Jahreszeit ab.','It depends on the season.','Cela dépend de la saison.')]],
   [X('Warum verzerrt eine Mercatorkarte gegen die Pole hin so stark?',
     'Why does a Mercator map distort so much towards the poles?',
     'Pourquoi la carte de Mercator déforme-t-elle tant vers les pôles ?'),
    X('Sie zieht die Meridiane zu Parallelen auseinander; gegen den Pol wird dadurch alles breiter gezogen.',
     'It pulls the meridians apart into parallel lines; towards the pole everything is stretched sideways.',
     'Elle écarte les méridiens en lignes parallèles ; tout est étiré vers les pôles.'),
    [X('Dort liegt mehr Eis.','There is more ice there.','Il y a plus de glace.'),
     X('Die Erde ist an den Polen abgeflacht.','The Earth is flattened at the poles.','La Terre est aplatie aux pôles.'),
     X('Dort sind weniger Länder zu zeichnen.','There are fewer countries to draw there.','Il y a moins de pays à dessiner.')]],
   [X('Wie genau sind die Koordinaten auf der Weltkarte dieser App?','How accurate are the coordinates on this app’s world map?','Quelle est la précision des coordonnées de cette carte ?'),
    X('Auf etwa 0,07 Grad, also wenige Kilometer.','To about 0.07 degrees, a few kilometres.','À environ 0,07 degré.'),
    [X('Auf den Meter genau.','To the metre.','Au mètre près.'),
     X('Auf etwa 10 Grad.','To about 10 degrees.','À environ 10 degrés.'),
     X('Das lässt sich nicht sagen.','There is no telling.','On ne peut pas le dire.')]],
   [X('Warum fragt die App auf der Weltkarte nur nach ganzen und halben Graden?',
     'Why does the app ask only for whole and half degrees on the world map?',
     'Pourquoi l’app ne demande-t-elle que des degrés entiers ou des demi-degrés ?'),
    X('Weil die Karte nicht genauer ist; eine feinere Frage täte genauer, als sie ist.',
     'Because the map is no more accurate than that; a finer question would pretend to a precision it has not got.',
     'Parce que la carte n’est pas plus précise.'),
    [X('Weil Bogenminuten zu schwierig sind.','Because minutes of arc are too difficult.','Parce que les minutes sont trop difficiles.'),
     X('Weil der Atlas es auch so macht.','Because the atlas does it that way.','Parce que l’atlas fait pareil.'),
     X('Weil die Zahlen sonst zu lang werden.','Because the numbers would get too long.','Parce que les nombres seraient trop longs.')]]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Jede Karte muss sich entscheiden, was sie richtig wiedergibt.',
    'Every map has to choose what it keeps right.','Chaque carte doit choisir ce qu’elle conserve.'),q[1]]);},
 {keineRep:true});

/* ---- Allgemeinwissen: Geografie ----
   Die Fragen kommen aus den Kartenpaketen der App, nicht aus dem Kopf:
   Kontinente, Meere, Länder, Hauptstädte, Gebirge, Flüsse und die
   Kantone. Ohne geladene Karte entfallen sie. */
rztopic('rz-allgemein',0,['Geografisches Allgemeinwissen','General geography','Culture géographique'],
 ['Die Erde hat sieben Kontinente und fünf Ozeane. Hier kommen Länder, Hauptstädte, Gebirge, Flüsse, Meere und die Schweizer Kantone vor. Alle Fragen stammen aus den Karten dieser App.'+rzzusatz,
  'The Earth has seven continents and five oceans. Countries, capitals, mountains, rivers, seas and the Swiss cantons come up here. Every question comes from the maps in this app.'+rzzusatz,
  'La Terre compte sept continents et cinq océans. Toutes les questions viennent des cartes de cette app.'+rzzusatz],
 lv=>{
  const arten=[
   {pack:'world',layer:'continents',
    f:X('Welcher Kontinent ist hier hervorgehoben?','Which continent is highlighted?','Quel continent est mis en évidence ?')},
   {pack:'world',layer:'countries',
    f:X('Welches Land ist hier hervorgehoben?','Which country is highlighted?','Quel pays est mis en évidence ?')},
   {pack:'world',layer:'seas',
    f:X('Welches Meer ist hier hervorgehoben?','Which sea is highlighted?','Quelle mer est mise en évidence ?')},
   {pack:'world',layer:'mountains',
    f:X('Welcher Berg ist hier zu sehen?','Which mountain is shown?','Quelle montagne est montrée ?')},
   {pack:'world',layer:'rivers',
    f:X('Welcher Fluss ist hier hervorgehoben?','Which river is highlighted?','Quel fleuve est mis en évidence ?')},
   {pack:'ch',layer:'cantons',
    f:X('Welcher Kanton ist hier hervorgehoben?','Which canton is highlighted?','Quel canton est mis en évidence ?')},
   {pack:'ch',layer:'mountains',
    f:X('Welcher Berg ist hier zu sehen?','Which mountain is shown?','Quelle montagne est montrée ?')}];
  const moeglich=arten.filter(a=>rzFeld(a.pack,a.layer,null));
  if(!moeglich.length)return rzAllgemeinOhneKarte(lv);
  const a=pick(moeglich);
  const q=rzFeld(a.pack,a.layer,null);
  const ziel=pick(q.f);
  if(lv>=4){
   return steps({type:'map',map:{pack:a.pack,task:'tap',target:ziel.id},
    prompt:X('Tippe auf ','Tap ','Touche ')+fname(ziel)+'.'},
    [X('Schau zuerst, in welchem Teil der Karte es liegen muss.','First work out which part of the map it must be in.','Regarde d’abord dans quelle partie de la carte.'),
     fname(ziel)]);}
  const falsch=shuffle(q.f.filter(f=>f.id!==ziel.id)).slice(0,lv<=2?2:3).map(fname);
  return steps({type:'map',map:{pack:a.pack,task:'choose',target:ziel.id,
    options:[ziel.id].concat(shuffle(q.f.filter(f=>f.id!==ziel.id)).slice(0,lv<=2?2:3).map(f=>f.id))},
   prompt:a.f},
   [X('Die Karte zeigt es hervorgehoben.','The map shows it highlighted.','La carte le met en évidence.'),fname(ziel)]);},
 {keineRep:true});
/* Ohne Karten bleiben die Zahlen, die kein Kartenpaket braucht. */
function rzAllgemeinOhneKarte(lv){
 const F=[
  [X('Wie viele Kontinente hat die Erde?','How many continents has the Earth?','Combien de continents ?'),'7',['5','6','8']],
  [X('Wie viele Ozeane zählt man?','How many oceans are counted?','Combien d’océans ?'),'5',['3','4','7']],
  [X('Wie viele Kantone hat die Schweiz?','How many cantons has Switzerland?','Combien de cantons ?'),'26',['20','23','27']],
  [X('Welches ist der grösste Ozean?','Which is the largest ocean?','Quel est le plus grand océan ?'),
   X('Der Pazifische Ozean.','The Pacific Ocean.','L’océan Pacifique.'),
   [X('Der Atlantische Ozean.','The Atlantic Ocean.','L’océan Atlantique.'),
    X('Der Indische Ozean.','The Indian Ocean.','L’océan Indien.'),
    X('Der Arktische Ozean.','The Arctic Ocean.','L’océan Arctique.')]],
  [X('Welcher Kontinent ist der grösste?','Which continent is the largest?','Quel continent est le plus grand ?'),
   X('Asien.','Asia.','L’Asie.'),[X('Afrika.','Africa.','L’Afrique.'),
    X('Nordamerika.','North America.','L’Amérique du Nord.'),X('Europa.','Europe.','L’Europe.')]]];
 const q=pick(F);
 return steps(rzWahl(q[0],q[1],q[2]),[X('Denk an die Weltkarte.','Think of the world map.','Pense à la carte du monde.'),q[1]]);}

/* ---- Die Repetition ----
   Jede zehnte Aufgabe, in jedem Thema. Der Stoff der früheren Teile
   liegt mir nicht vor: gesucht wurde im Index der Ablage, im Arbeits-
   baum, in _Archive und _Inbox und in Outlook, und die Arbeitsblätter 1
   bis 5 sind an keiner dieser Stellen. Hier steht darum das, was die
   Blätter 6 bis 9 ausdrücklich voraussetzen - Gestalt der Erde, Pole,
   Äquator, Halbkugeln, Himmelsrichtungen. Kommen die früheren Blätter
   nach, treten sie an diese Stelle. */
rztopic('rz-repetition',0,['Repetition aus den früheren Teilen','Revision from the earlier parts','Révision des parties précédentes'],
 ['Was die Blätter 6 bis 9 voraussetzen: die Erde ist eine Kugel, sie hat zwei Pole, der Äquator teilt sie in zwei Halbkugeln, und die Himmelsrichtungen ordnen die Karte. Jede zehnte Aufgabe in diesem Spiel kommt aus dieser Repetition.'+rzzusatz,
  'What sheets 6 to 9 take for granted: the Earth is a sphere, it has two poles, the equator divides it into two hemispheres, and the compass directions order the map. Every tenth task in this game comes from this revision.'+rzzusatz,
  'Ce que les fiches 6 à 9 supposent acquis : la Terre est une sphère, elle a deux pôles, l’équateur la partage en deux hémisphères.'+rzzusatz],
 lv=>RZ_REP_G(lv),{keineRep:true});
RZ_REP_G=function(lv){
 const F=[
  [X('Welche Gestalt hat die Erde?','What shape has the Earth?','Quelle est la forme de la Terre ?'),
   X('Eine Kugel, an den Polen leicht abgeflacht.','A sphere, slightly flattened at the poles.','Une sphère, légèrement aplatie aux pôles.'),
   [X('Eine Scheibe.','A disc.','Un disque.'),X('Ein Würfel.','A cube.','Un cube.'),
    X('Ein Ei, an den Polen spitz.','An egg, pointed at the poles.','Un œuf.')]],
  [X('Wie heissen die beiden Pole?','What are the two poles called?','Comment s’appellent les deux pôles ?'),
   X('Nordpol und Südpol.','North Pole and South Pole.','Pôle Nord et pôle Sud.'),
   [X('Ostpol und Westpol.','East Pole and West Pole.','Pôle Est et pôle Ouest.'),
    X('Oberpol und Unterpol.','Upper and lower pole.','Pôle haut et pôle bas.'),
    X('Magnetpol und Erdpol.','Magnetic pole and Earth pole.','Pôle magnétique et pôle terrestre.')]],
  [X('Wie viele Halbkugeln trennt der Äquator?','How many hemispheres does the equator divide?','Combien d’hémisphères sépare l’équateur ?'),
   X('Zwei: die Nordhalbkugel und die Südhalbkugel.','Two: the northern and the southern hemisphere.','Deux : l’hémisphère nord et l’hémisphère sud.'),
   [X('Vier.','Four.','Quatre.'),X('Drei.','Three.','Trois.'),X('Keine.','None.','Aucun.')]],
  [X('Auf welcher Halbkugel liegt die Schweiz?','In which hemisphere does Switzerland lie?','Dans quel hémisphère se trouve la Suisse ?'),
   X('Auf der Nordhalbkugel.','In the northern hemisphere.','Dans l’hémisphère nord.'),
   [X('Auf der Südhalbkugel.','In the southern hemisphere.','Dans l’hémisphère sud.'),
    X('Genau auf dem Äquator.','Exactly on the equator.','Sur l’équateur.'),
    X('Auf beiden zugleich.','In both at once.','Dans les deux.')]],
  [X('In welcher Richtung liegt auf einer Karte oben?','Which direction is at the top of a map?','Quelle direction est en haut d’une carte ?'),
   X('Norden.','North.','Le nord.'),[X('Süden.','South.','Le sud.'),
    X('Osten.','East.','L’est.'),X('Westen.','West.','L’ouest.')]],
  [X('Welche Himmelsrichtung liegt rechts von Norden?','Which direction lies to the right of north?','Quelle direction est à droite du nord ?'),
   X('Osten.','East.','L’est.'),[X('Westen.','West.','L’ouest.'),
    X('Süden.','South.','Le sud.'),X('Nordwesten.','North-west.','Le nord-ouest.')]]];
 const q=pick(F);
 const it=rzWahl(X('Repetition: ','Revision: ','Révision : ')+q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
 return steps(it,[X('Das kommt aus den früheren Teilen.','This is from the earlier parts.','Cela vient des parties précédentes.'),q[1]]);};

/* ---- Das Spiel ---- */
const RZ_GAME={id:'rz-erde',builtin:true,subject:'rz',kind:'other',items:[],
 packs:['world','ch'],gen:{topics:RZT.map(x=>x.id)}};
Object.defineProperty(RZ_GAME,'title',{get:()=>t('rz_title'),enumerable:true});
