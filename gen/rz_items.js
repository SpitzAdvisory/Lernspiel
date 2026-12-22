
/* ---- Lernziel 1: Das Gradnetz beschreiben (Blatt 6) ---- */
rztopic('rz-gradnetz',1,['Das Gradnetz','The grid of the Earth','Le quadrillage de la Terre'],
 ['Breitenkreise laufen parallel zum Äquator, von West nach Ost. Sie werden gegen die Pole hin kleiner, und der Äquator ist der längste. Meridiane laufen vom Nordpol zum Südpol, alle gleich lang, am Äquator am weitesten voneinander entfernt. Der Nullmeridian läuft durch Greenwich.'+rzq(1,6),
  'Parallels run parallel to the equator, west to east. They get smaller towards the poles, and the equator is the longest. Meridians run from the North Pole to the South Pole, all the same length, furthest apart at the equator. The prime meridian runs through Greenwich.'+rzq(1,6),
  'Les parallèles suivent l’équateur, d’ouest en est, et rétrécissent vers les pôles. Les méridiens vont du pôle Nord au pôle Sud, tous de même longueur.'+rzq(1,6)],
 lv=>{
  const F=[
   [X('Wie verlaufen die Breitenkreise?','How do the parallels run?','Comment vont les parallèles ?'),
    X('Parallel zum Äquator, von West nach Ost.','Parallel to the equator, west to east.','Parallèlement à l’équateur, d’ouest en est.'),
    [X('Vom Nordpol zum Südpol.','From the North Pole to the South Pole.','Du pôle Nord au pôle Sud.'),
     X('Von Greenwich aus sternförmig.','Radiating out from Greenwich.','En étoile depuis Greenwich.'),
     X('Schräg über die Wendekreise.','Slanting across the tropics.','En biais sur les tropiques.')]],
   [X('Wie verlaufen die Meridiane?','How do the meridians run?','Comment vont les méridiens ?'),
    X('Vom Nordpol zum Südpol, von Nord nach Süd.','From the North Pole to the South Pole, north to south.','Du pôle Nord au pôle Sud.'),
    [X('Parallel zum Äquator.','Parallel to the equator.','Parallèlement à l’équateur.'),
     X('Rund um den Polarkreis.','Around the polar circle.','Autour du cercle polaire.'),
     X('Von Ost nach West, immer gleich weit entfernt.','East to west, always the same distance apart.','D’est en ouest, toujours à la même distance.')]],
   [X('Wie lang sind die Breitenkreise?','How long are the parallels?','Quelle est la longueur des parallèles ?'),
    X('Unterschiedlich lang; der Äquator ist der längste.','Different lengths; the equator is the longest.','De longueurs différentes ; l’équateur est le plus long.'),
    [X('Alle gleich lang.','All the same length.','Tous de même longueur.'),
     X('Unterschiedlich lang; der Polarkreis ist der längste.','Different lengths; the polar circle is the longest.','De longueurs différentes ; le cercle polaire est le plus long.'),
     X('Am Pol am längsten, am Äquator am kürzesten.','Longest at the pole, shortest at the equator.','Les plus longs au pôle.')]],
   [X('Wie lang sind die Meridiane?','How long are the meridians?','Quelle est la longueur des méridiens ?'),
    X('Alle gleich lang.','All the same length.','Tous de même longueur.'),
    [X('Unterschiedlich lang; der Nullmeridian ist der längste.','Different lengths; the prime meridian is the longest.','De longueurs différentes.'),
     X('Gegen die Pole hin kürzer.','Shorter towards the poles.','Plus courts vers les pôles.'),
     X('Am Äquator am längsten.','Longest at the equator.','Les plus longs à l’équateur.')]],
   [X('Wie weit sind die Breitenkreise voneinander entfernt?','How far apart are the parallels?','À quelle distance sont les parallèles ?'),
    X('Alle gleich weit voneinander entfernt.','All the same distance apart.','Tous à la même distance.'),
    [X('Gegen die Pole hin immer weiter.','Further apart towards the poles.','De plus en plus loin vers les pôles.'),
     X('Gegen die Pole hin immer enger.','Closer together towards the poles.','De plus en plus proches vers les pôles.'),
     X('Am Nullmeridian am engsten.','Closest at the prime meridian.','Les plus proches au méridien zéro.')]],
   [X('Wie weit sind die Meridiane voneinander entfernt?','How far apart are the meridians?','À quelle distance sont les méridiens ?'),
    X('Am Äquator am weitesten, an den Polen treffen sie sich.','Furthest apart at the equator, meeting at the poles.','Au plus loin à l’équateur, ils se rejoignent aux pôles.'),
    [X('Überall gleich weit.','The same everywhere.','Partout la même.'),
     X('An den Polen am weitesten.','Furthest apart at the poles.','Au plus loin aux pôles.'),
     X('Am Nullmeridian am weitesten.','Furthest apart at the prime meridian.','Au plus loin au méridien zéro.')]],
   [X('Wie viele Meridiane zählt man im Gradnetz?','How many meridians does the grid count?','Combien de méridiens compte le quadrillage ?'),
    X('360, also je 180 östlich und westlich von Greenwich.','360, that is 180 east and 180 west of Greenwich.','360, soit 180 à l’est et 180 à l’ouest.'),
    [X('180, also je 90 östlich und westlich.','180, that is 90 east and 90 west.','180, soit 90 de chaque côté.'),
     X('90 östlich und 90 westlich, zusammen 180.','90 east and 90 west, 180 in all.','90 à l’est et 90 à l’ouest.'),
     X('24, einer für jede Stunde.','24, one for every hour.','24, un par heure.')]],
   [X('Bis zu welcher Zahl zählen die Breitengrade?','To which number do the degrees of latitude count?','Jusqu’à quel nombre vont les degrés de latitude ?'),
    X('Bis 90: vom Äquator mit 0° bis zum Pol mit 90°.','To 90: from the equator at 0° to the pole at 90°.','Jusqu’à 90 : de l’équateur à 0° au pôle à 90°.'),
    [X('Bis 180, wie bei den Längengraden.','To 180, like the degrees of longitude.','Jusqu’à 180, comme les longitudes.'),
     X('Bis 360, einmal um die Erde.','To 360, once around the Earth.','Jusqu’à 360.'),
     X('Bis 60, wie die Minuten.','To 60, like the minutes.','Jusqu’à 60.')]],
   [X('Wo liegt der Nullmeridian?','Where does the prime meridian run?','Où passe le méridien zéro ?'),
    X('Durch Greenwich bei London.','Through Greenwich near London.','Par Greenwich, près de Londres.'),
    [X('Durch Paris.','Through Paris.','Par Paris.'),
     X('Durch den Nordpol und Rom.','Through the North Pole and Rome.','Par le pôle Nord et Rome.'),
     X('Mitten durch den Pazifik.','Right across the Pacific.','En plein Pacifique.')]],
   [X('Was trennt der Äquator?','What does the equator separate?','Que sépare l’équateur ?'),
    X('Die Nordhalbkugel von der Südhalbkugel.','The northern from the southern hemisphere.','L’hémisphère nord de l’hémisphère sud.'),
    [X('Die Osthalbkugel von der Westhalbkugel.','The eastern from the western hemisphere.','L’hémisphère est de l’hémisphère ouest.'),
     X('Die Wendekreise voneinander.','The two tropics from each other.','Les deux tropiques.'),
     X('Die alte von der neuen Welt.','The old world from the new.','L’ancien monde du nouveau.')]]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Denk an die Zeichnung auf deinem Blatt: die Kreise liegen waagrecht, die Halbkreise senkrecht.',
    'Think of the drawing on your sheet: the circles lie flat, the half-circles stand upright.',
    'Pense au dessin de ta fiche.'),q[1]]);});

/* ---- Lernziel 2: Koordinaten zu einem Ort bestimmen (Blatt 6 und 7) ---- */
rztopic('rz-koord-lesen',2,['Koordinaten ablesen','Reading coordinates','Lire des coordonnées'],
 ['Zuerst die Breite, dann die Länge, und beide immer mit der Himmelsrichtung: 47° N / 9° E. Ohne N, S, E oder W ist die Angabe unvollständig, denn 47° Nord und 47° Süd liegen weit auseinander. Feiner als ein Grad misst man in Bogenminuten: 1° hat 60′.'+rzq(2,'6 und 7'),
  'Latitude first, then longitude, and both always with the direction: 47° N / 9° E. Without N, S, E or W the reading is incomplete, because 47° north and 47° south are far apart. Finer than a degree, you measure in minutes: 1° has 60′.'+rzq(2,'6 and 7'),
  'D’abord la latitude, puis la longitude, toujours avec la direction : 47° N / 9° E.'+rzq(2,'6 et 7')],
 lv=>{
  const welt=lv<=3||!rzPack('ch');
  const o=welt?rzOrt('world','cities',f=>f.capital||((f.pop||0)>2e6))
   :rzOrt('ch','cities',null);
  if(!o)return rzGradWahl(lv);
  const min=!welt&&lv>=4;
  const soll=ortText(o.lat,o.lon,min);
  const nah=(v,d)=>v+d;
  if(lv<=2){
   const f1=ortText(nah(o.lat,0),-o.lon,min);
   const f2=ortText(-o.lat,o.lon,min);
   const f3=ortText(o.lon,o.lat,min);
   const it=rzWahl(X('Lies die Koordinaten von ','Read the coordinates of ','Lis les coordonnées de ')
     +fname(o.f)+'.',soll,[f1,f2,f3].filter(x=>x!==soll),
    {fig:()=>rzKarte(o.P,{marke:[o.lat,o.lon]})});
   return steps(it,[X('Zuerst die Breite nach Norden oder Süden, dann die Länge nach Osten oder Westen.',
     'Latitude north or south first, then longitude east or west.','D’abord la latitude, puis la longitude.'),
    fname(o.f)+': '+soll]);}
  const it={type:'input',tippen:true,
   prompt:X('Lies die Koordinaten ab und schreibe sie auf. Zuerst die Breite, dann die Länge.',
    'Read off the coordinates and write them down. Latitude first, then longitude.',
    'Lis les coordonnées et écris-les.')+'\n'+fname(o.f),
   answer:soll,accept:rzKoordFormen(o.lat,o.lon,min),
   fig:()=>rzKarte(o.P,{marke:[o.lat,o.lon]}),
   pruefe:v=>rzKoordPruef(v,o.lat,o.lon,min?0.1:0.75)};
  return steps(it,[X('Vergiss die Himmelsrichtung nicht: N oder S, E oder W.',
    'Do not forget the direction: N or S, E or W.','N’oublie pas la direction.'),
   X('Die Breite steht zuerst.','Latitude comes first.','La latitude vient en premier.'),
   fname(o.f)+': '+soll]);});

/* Ohne geladene Karte bleibt die Schreibweise selbst die Aufgabe. */
function rzGradWahl(lv){
 const b=ri(5,70)*(Math.random()<0.5?1:-1), l=ri(5,170)*(Math.random()<0.5?1:-1);
 const soll=ortText(b,l,false);
 const it=rzWahl(X('Welche Schreibweise ist richtig für den Punkt ','Which notation is correct for the point ','Quelle notation est correcte pour le point ')
   +Math.abs(b)+'° '+(b<0?X('südlicher Breite','south','de latitude sud'):X('nördlicher Breite','north','de latitude nord'))
   +' und '+Math.abs(l)+'° '+(l<0?X('westlicher Länge','west','de longitude ouest'):X('östlicher Länge','east','de longitude est'))+'?',
  soll,[Math.abs(b)+'° / '+Math.abs(l)+'°',ortText(l,b,false),ortText(-b,-l,false)]);
 return steps(it,[X('Breite zuerst, und immer mit der Himmelsrichtung.','Latitude first, always with the direction.','La latitude d’abord.'),soll]);}
/* Erlaubte Schreibweisen derselben Angabe. */
function rzKoordFormen(lat,lon,min){
 const a=[];
 for(const m of [false,true]){
  const b=breiteText(lat,m),l=laengeText(lon,m);
  for(const tr of [' / ','/',' ',', ']){
   a.push(b+tr+l);a.push((b+tr+l).replace(/\u00a0/g,' '));a.push((b+tr+l).replace(/\u00a0/g,''));}}
 return [...new Set(a)];}
/* Geprueft wird der Wert, nicht das Zeichen: «47 N 9 E» gilt wie «47° N / 9° E». */
function rzKoordPruef(v,lat,lon,tol){
 const s=String(v||'').trim();
 const teile=s.split(/[\/,;]| {2,}/).map(x=>x.trim()).filter(Boolean);
 let bTxt=teile[0]||'',lTxt=teile[1]||'';
 if(teile.length===1){
  const m=s.match(/^(.*?[NSns])\s*(.*)$/);
  if(m){bTxt=m[1];lTxt=m[2];}}
 const b=gradLesen(bTxt,'b'), l=gradLesen(lTxt,'l');
 if(!b||b.fehler||!l||l.fehler)return false;
 return Math.abs(b.wert-lat)<=tol&&Math.abs(l.wert-lon)<=tol;}

/* ---- Lernziel 3: Den Ort zu Koordinaten finden (Blatt 7) ---- */
rztopic('rz-koord-finden',3,['Den Ort zu Koordinaten finden','Finding the place from coordinates','Trouver le lieu d’après les coordonnées'],
 ['Gegeben sind Breite und Länge, gesucht ist der Ort. Zuerst den Breitenkreis suchen, dann den Meridian, und am Kreuzungspunkt nachsehen. Auf der Weltkarte der App sind die Meridiane gebogen, weil die Karte flächentreu ist; im Atlas siehst du dasselbe.'+rzq(3,7),
  'Latitude and longitude are given, the place is wanted. Find the parallel first, then the meridian, and look where they cross. On the app’s world map the meridians are curved, because the map is equal-area; an atlas shows the same.'+rzq(3,7),
  'La latitude et la longitude sont données, le lieu est cherché. Cherche d’abord le parallèle, puis le méridien.'+rzq(3,7)],
 lv=>{
  const o=rzOrt('world','cities',f=>f.capital||((f.pop||0)>3e6));
  if(!o)return rzGradWahl(lv);
  const P=o.P;
  if(lv>=4){
   /* Antippen: die Stelle auf der Karte selbst finden. */
   const tol=lv===5?6:9;
   return steps({type:'map',map:{pack:'world',task:'koord',lat:o.lat,lon:o.lon,tol,
     nameId:o.f.id},
    prompt:X('Tippe auf die Stelle ','Tap the point ','Touche l’endroit ')+ortText(o.lat,o.lon,false)+'.'},
    [X('Zuerst den Breitenkreis suchen, dann den Meridian.','Find the parallel first, then the meridian.','Cherche d’abord le parallèle.'),
     X('Dort liegt ','There lies ','Là se trouve ')+fname(o.f)+'.']);}
  /* Auswaehlen: welcher Ort liegt dort. */
  const q=rzFeld('world','cities',f=>f.capital||((f.pop||0)>3e6));
  const falsch=shuffle(q.f.filter(f=>f.id!==o.f.id)).slice(0,lv<=2?2:3).map(fname);
  const it=rzWahl(X('Welcher Ort liegt bei ','Which place lies at ','Quel lieu se trouve à ')+ortText(o.lat,o.lon,false)+'?',
   fname(o.f),falsch,{fig:()=>rzKarte(P,{marke:[o.lat,o.lon]})});
  return steps(it,[X('Der rote Punkt steht auf den gesuchten Koordinaten.','The red dot sits on the coordinates asked for.','Le point rouge est sur les coordonnées.'),
   fname(o.f)+': '+ortText(o.lat,o.lon,false)]);});

/* ---- Lernziel 4: Warum es Tag und Nacht gibt (Blatt 8) ---- */
rztopic('rz-tagnacht',4,['Tag und Nacht','Day and night','Le jour et la nuit'],
 ['Die Erde dreht sich in 24 Stunden einmal um ihre eigene Achse, von West nach Ost. Die Sonne bestrahlt immer die eine Hälfte: dort ist Tag, auf der abgewandten Seite Nacht. Die Sonne wandert nicht; sie steht still, und die Erde dreht sich unter ihr durch. Darum geht sie uns im Osten auf und im Westen unter.'+rzq(4,8),
  'The Earth turns once on its own axis in 24 hours, from west to east. The Sun lights one half: there it is day, on the far side night. The Sun does not travel; it stands still and the Earth turns beneath it. That is why it rises in the east and sets in the west.'+rzq(4,8),
  'La Terre tourne sur elle-même en 24 heures, d’ouest en est. Le Soleil éclaire une moitié : c’est le jour.'+rzq(4,8)],
 lv=>{
  const F=[
   [X('Warum gibt es auf der Erde Tag und Nacht?','Why are there day and night on Earth?','Pourquoi y a-t-il le jour et la nuit ?'),
    X('Die Erde dreht sich in 24 Stunden einmal um ihre Achse; die Sonne bestrahlt immer nur eine Hälfte.',
     'The Earth turns on its axis once in 24 hours; the Sun lights only one half at a time.',
     'La Terre tourne sur son axe en 24 heures ; le Soleil n’éclaire qu’une moitié.'),
    [X('Die Sonne wandert in 24 Stunden einmal um die Erde.','The Sun travels around the Earth once in 24 hours.','Le Soleil fait le tour de la Terre en 24 heures.'),
     X('Die Erde zieht in einem Jahr einmal um die Sonne.','The Earth goes around the Sun once a year.','La Terre fait le tour du Soleil en un an.'),
     X('Die Erdachse ist um 23,4° geneigt.','The axis is tilted by 23.4°.','L’axe est incliné de 23,4°.')]],
   [X('In welche Richtung dreht sich die Erde?','In which direction does the Earth turn?','Dans quel sens tourne la Terre ?'),
    X('Von West nach Ost.','From west to east.','D’ouest en est.'),
    [X('Von Ost nach West.','From east to west.','D’est en ouest.'),
     X('Von Nord nach Süd.','From north to south.','Du nord au sud.'),
     X('Einmal so, einmal anders, je nach Jahreszeit.','One way, then the other, depending on the season.','Dans un sens puis dans l’autre.')]],
   [X('Die Sonne geht im Osten auf. Was geschieht wirklich?','The Sun rises in the east. What really happens?','Le Soleil se lève à l’est. Que se passe-t-il vraiment ?'),
    X('Die Sonne steht still; die Erde dreht sich nach Osten, und darum kommt die Sonne im Osten in Sicht.',
     'The Sun stands still; the Earth turns eastwards, so the Sun comes into view in the east.',
     'Le Soleil ne bouge pas ; la Terre tourne vers l’est.'),
    [X('Die Sonne wandert am Himmel von Osten nach Westen.','The Sun travels across the sky from east to west.','Le Soleil traverse le ciel d’est en ouest.'),
     X('Die Erde kippt am Morgen nach vorn.','The Earth tips forward in the morning.','La Terre bascule le matin.'),
     X('Die Sonne wird am Morgen angezündet.','The Sun is lit in the morning.','Le Soleil s’allume le matin.')]],
   [X('Wie nennt man die Drehung der Erde um sich selbst?','What is the Earth’s turn on its own axis called?','Comment s’appelle la rotation de la Terre sur elle-même ?'),
    X('Erdrotation.','Rotation.','La rotation.'),
    [X('Erdrevolution.','Revolution.','La révolution.'),
     X('Erdneigung.','Tilt.','L’inclinaison.'),
     X('Erdumlauf.','Orbit.','L’orbite.')]]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Denk daran, was sich bewegt und was stillsteht.','Think about what moves and what stands still.','Pense à ce qui bouge et ce qui ne bouge pas.'),q[1]]);});

/* ---- Lernziel 5: Zeitzonen (Blatt 8) ---- */
rztopic('rz-zeitzonen',5,['Zeitzonen','Time zones','Les fuseaux horaires'],
 ['Die Erde dreht sich in 24 Stunden um 360°, also in einer Stunde um 15°. Darum ist die Erde in 24 Zonen zu je 15° geteilt. Die Schweiz gehört zur MEZ, das ist UTC +1. Einige Zonen gehen um eine halbe Stunde daneben, zum Beispiel Teheran mit +3:30 und Indien mit +5:30. Hier gilt immer die Zonenzeit ohne Sommerzeit, so wie im Atlas.'+rzq(5,8),
  'The Earth turns 360° in 24 hours, so 15° in one hour. The Earth is divided into 24 zones of 15° each. Switzerland belongs to CET, that is UTC +1. A few zones are offset by half an hour, for example Tehran at +3:30 and India at +5:30. Standard zone time applies here, without summer time, as in the atlas.'+rzq(5,8),
  'La Terre tourne de 360° en 24 heures, donc de 15° par heure. Il y a 24 fuseaux de 15°. La Suisse est à UTC +1.'+rzq(5,8)],
 lv=>{
  if(lv<=2){
   const F=[
    [X('Um wie viele Grad dreht sich die Erde in einer Stunde?','How many degrees does the Earth turn in one hour?','De combien de degrés la Terre tourne-t-elle en une heure ?'),
     '15°',['24°','30°','60°']],
    [X('In wie viele Zeitzonen ist die Erde geteilt?','Into how many time zones is the Earth divided?','En combien de fuseaux la Terre est-elle divisée ?'),
     '24',['12','15','360']],
    [X('Zu welcher Zonenzeit gehört die Schweiz?','Which zone time does Switzerland use?','Quel fuseau utilise la Suisse ?'),
     'UTC +1 (MEZ)',['UTC ±0','UTC +2','UTC −1']],
    [X('Um wie viel ist die MEZ von der Weltzeit in London verschoben?','By how much does CET differ from world time in London?','De combien l’heure d’Europe centrale diffère-t-elle de Londres ?'),
     X('Um eine Stunde voraus.','One hour ahead.','D’une heure en avance.'),
     [X('Um eine Stunde zurück.','One hour behind.','D’une heure en retard.'),
      X('Gar nicht.','Not at all.','Pas du tout.'),
      X('Um zwei Stunden voraus.','Two hours ahead.','De deux heures en avance.')]]];
   const q=pick(F);
   return steps(rzWahl(q[0],q[1],q[2]),[X('Rechne: 360° in 24 Stunden.','Work it out: 360° in 24 hours.','Calcule : 360° en 24 heures.'),q[1]]);}
  const z=rzZone();
  if(lv===3){
   const falsch=[...new Set(shuffle(RZ_ZONEN).map(x=>x[1]).filter(v=>v!==z[1]))].slice(0,3).map(rzUtc);
   return steps(rzWahl(X('Zu welcher Zonenzeit gehört ','Which zone time does ','Quel fuseau utilise ')+z[0]+'?',
    rzUtc(z[1]),falsch),[X('Denk an die Lage auf der Karte: östlich von Greenwich wird vorgestellt.',
     'Think where it lies: east of Greenwich the clock goes forward.','Pense à sa position par rapport à Greenwich.'),
    z[0]+': '+rzUtc(z[1])]);}
  /* Aus der Laenge die theoretische Zone rechnen - das ist das Verfahren. */
  const o=rzOrt('world','cities',f=>f.capital||((f.pop||0)>2e6));
  const lon=o?o.lon:ri(-179,179);
  const zone=Math.round(lon/15);
  const nam=o?fname(o.f):X('ein Ort bei ','a place at ','un lieu à ')+laengeText(lon,false);
  const it={type:'input',tippen:true,
   prompt:X('Rechne aus der geografischen Länge die Zeitzone: ','Work out the time zone from the longitude: ','Calcule le fuseau à partir de la longitude : ')
    +nam+', '+laengeText(lon,false)+'.\n'
    +X('Schreibe die Zahl, zum Beispiel +3 oder −5.','Write the number, for example +3 or −5.','Écris le nombre, par exemple +3 ou −5.'),
   answer:(zone>=0?'+':'−')+Math.abs(zone),
   accept:[String(zone),(zone>=0?'+':'-')+Math.abs(zone),(zone>=0?'+':'−')+Math.abs(zone),
    'UTC '+(zone>=0?'+':'−')+Math.abs(zone)]};
  return steps(it,[X('Teile die Länge durch 15 und runde.','Divide the longitude by 15 and round.','Divise la longitude par 15 et arrondis.'),
   Math.round(lon)+' : 15 = '+(lon/15).toFixed(1)+' → '+(zone>=0?'+':'−')+Math.abs(zone)]);});

/* ---- Lernziel 6: Zeitverschiebung rechnen (Blatt 8) ---- */
rztopic('rz-zeitversch',6,['Zeitverschiebung','Time difference','Le décalage horaire'],
 ['Nach Osten wird die Uhr vorgestellt, nach Westen zurück. Die Verschiebung ist die Differenz der beiden Zonen: von UTC +1 nach UTC +9 sind es acht Stunden vor. Überschreitet die Rechnung Mitternacht, ändert das Datum mit.'+rzq(6,8),
  'Travelling east you put the clock forward, west you put it back. The shift is the difference of the two zones: from UTC +1 to UTC +9 is eight hours forward. Where the sum crosses midnight, the date changes with it.'+rzq(6,8),
  'Vers l’est on avance la montre, vers l’ouest on la recule.'+rzq(6,8)],
 lv=>{
  if(lv===1){
   const ost=Math.random()<0.5;
   return steps(rzWahl(ost?X('Du reist nach Osten. Was machst du mit der Uhr?','You travel east. What do you do with your watch?','Tu voyages vers l’est. Que fais-tu de ta montre ?')
     :X('Du reist nach Westen. Was machst du mit der Uhr?','You travel west. What do you do with your watch?','Tu voyages vers l’ouest. Que fais-tu de ta montre ?'),
    ost?X('Vorstellen.','Put it forward.','L’avancer.'):X('Zurückstellen.','Put it back.','La reculer.'),
    [ost?X('Zurückstellen.','Put it back.','La reculer.'):X('Vorstellen.','Put it forward.','L’avancer.'),
     X('Stehen lassen.','Leave it alone.','Ne rien changer.')]),
    [X('Die Sonne geht im Osten früher auf.','The Sun rises earlier in the east.','Le Soleil se lève plus tôt à l’est.'),
     ost?X('Nach Osten: vorstellen.','East: forward.','Vers l’est : avancer.'):X('Nach Westen: zurückstellen.','West: back.','Vers l’ouest : reculer.')]);}
  const [a,b]=rzZonePaar();
  const d=b[1]-a[1];
  if(lv===2){
   const falsch=[...new Set([d+1,d-1,-d,d+2].filter(v=>v!==d))].slice(0,3)
    .map(v=>(v>=0?'+':'−')+Math.abs(v)+' h');
   return steps(rzWahl(X('Wie gross ist die Zeitverschiebung von ','How big is the time difference from ','Quel est le décalage de ')
     +a[0]+' ('+rzUtc(a[1])+') '+X('nach','to','à')+' '+b[0]+' ('+rzUtc(b[1])+')?',
    (d>=0?'+':'−')+Math.abs(d)+' h',falsch),
    [X('Zieh die beiden Zonen voneinander ab.','Subtract one zone from the other.','Soustrais les deux fuseaux.'),
     rzOff(b[1])+' − ('+rzOff(a[1])+') = '+(d>=0?'+':'−')+Math.abs(d)]);}
  const h=ri(0,23), m=pick([0,15,30,45]);
  const r=rzSchieben(h,m,d);
  const soll=rzUhr(r.h,r.m);
  const it={type:'input',tippen:true,
   prompt:X('In ','In ','À ')+a[0]+' ('+rzUtc(a[1])+') '+X('ist es','it is','il est')+' '+rzUhr(h,m)+'.\n'
    +X('Wie spät ist es in ','What time is it in ','Quelle heure est-il à ')+b[0]+' ('+rzUtc(b[1])+')?\n'
    +X('Schreibe die Uhrzeit, zum Beispiel 14:30.','Write the time, for example 14:30.','Écris l’heure, par exemple 14:30.'),
   answer:soll+rzTagText(r.tag),
   accept:[soll,soll.replace(':','.'),soll.replace(/^0/,''),String(r.h)+':'+pad(r.m)]};
  return steps(it,[X('Rechne zuerst die Verschiebung aus.','Work out the shift first.','Calcule d’abord le décalage.'),
   rzOff(b[1])+' − ('+rzOff(a[1])+') = '+(d>=0?'+':'−')+Math.abs(d)+' h',
   rzUhr(h,m)+' '+(d>=0?'+':'−')+' '+Math.abs(d)+' h = '+soll+rzTagText(r.tag)]);});

/* ---- Lernziel 7: Flugdauer aus dem Flugplan (Blatt 8) ---- */
rztopic('rz-flugdauer',7,['Flugdauer','Flight duration','La durée de vol'],
 ['Im Flugplan stehen beide Zeiten als Ortszeit. Die wirkliche Flugdauer bekommst du so: rechne die Ankunftszeit zuerst in die Zeit des Abflugorts um, dann zieh die Abflugzeit ab. Ein Flug nach Westen sieht im Plan kurz aus und ist es nicht.'+rzq(7,8),
  'A timetable shows both times as local time. For the real flight time, first convert the arrival into the time of the departure place, then subtract the departure time. A westbound flight looks short in the timetable and is not.'+rzq(7,8),
  'L’horaire donne les deux heures en heure locale. Convertis l’arrivée dans l’heure du départ, puis soustrais.'+rzq(7,8)],
 lv=>{
  const [a,b]=rzZonePaar();
  const d=b[1]-a[1];
  const dauerMin=lv<=2?ri(2,8)*60:ri(90,14*60);
  const ab={h:ri(0,23),m:pick([0,10,20,30,40,50])};
  /* Ankunft in Ortszeit des Ziels. */
  const an=rzSchieben(ab.h,ab.m+dauerMin,d);
  const hh=Math.floor(dauerMin/60), mm=dauerMin%60;
  const soll=mm?hh+' h '+mm+' min':hh+' h';
  const frage=X('Flug von ','Flight from ','Vol de ')+a[0]+' ('+rzUtc(a[1])+') '+X('nach','to','à')+' '+b[0]+' ('+rzUtc(b[1])+').\n'
   +X('Abflug','Departure','Départ')+' '+rzUhr(ab.h,ab.m)+' '+X('Ortszeit','local time','heure locale')+', '
   +X('Ankunft','arrival','arrivée')+' '+rzUhr(an.h,an.m)+' '+X('Ortszeit','local time','heure locale')+rzTagText(an.tag)+'.\n'
   +X('Wie lange dauert der Flug wirklich?','How long does the flight really take?','Combien dure vraiment le vol ?');
  if(lv<=2){
   const falsch=[...new Set([dauerMin-d*60,dauerMin+d*60,dauerMin+60].filter(v=>v!==dauerMin&&v>0))]
    .slice(0,3).map(v=>Math.floor(v/60)+' h'+(v%60?' '+(v%60)+' min':''));
   return steps(rzWahl(frage,soll,falsch),
    [X('Die Zeitverschiebung beträgt ','The time difference is ','Le décalage est de ')+(d>=0?'+':'−')+Math.abs(d)+' h.',soll]);}
  const it={type:'input',tippen:true,prompt:frage+'\n'
    +X('Schreibe zum Beispiel 7 h 20 min.','Write for example 7 h 20 min.','Écris par exemple 7 h 20 min.'),
   answer:soll,
   accept:[soll,hh+'h'+(mm?' '+mm+'min':''),hh+':'+pad(mm),String(hh)+' '+String(mm),
    hh+'h'+pad(mm),mm?null:String(hh)].filter(Boolean)};
  return steps(it,[X('Rechne die Ankunft zuerst in die Zeit von ','First convert the arrival into the time of ','Convertis d’abord l’arrivée dans l’heure de ')+a[0]+'.',
   X('Zeitverschiebung: ','Time difference: ','Décalage : ')+(d>=0?'+':'−')+Math.abs(d)+' h.',
   X('Ankunft in der Zeit von ','Arrival in the time of ','Arrivée à l’heure de ')+a[0]+': '
    +rzUhr(rzSchieben(an.h,an.m,-d).h,rzSchieben(an.h,an.m,-d).m)+'. '
    +X('Minus Abflug','Minus departure','Moins le départ')+' '+rzUhr(ab.h,ab.m)+' = '+soll]);});

/* ---- Lernziel 8: Die beiden Bewegungen (Blatt 9) ---- */
rztopic('rz-bewegungen',8,['Die zwei Bewegungen der Erde','The two movements of the Earth','Les deux mouvements de la Terre'],
 ['Die Erdrotation ist die Drehung um die eigene Achse und dauert 24 Stunden. Die Erdrevolution ist der Umlauf um die Sonne und dauert ein Jahr, genauer 365 Tage und knapp 6 Stunden - daher das Schaltjahr.'+rzq(8,9),
  'Rotation is the turn on its own axis and takes 24 hours. Revolution is the orbit around the Sun and takes a year, more exactly 365 days and almost 6 hours, which is where the leap year comes from.'+rzq(8,9),
  'La rotation dure 24 heures, la révolution autour du Soleil dure un an.'+rzq(8,9)],
 lv=>{
  const F=[
   [X('Wie heisst die Drehung der Erde um die eigene Achse, und wie lange dauert sie?','What is the turn on its own axis called, and how long does it take?','Comment s’appelle la rotation sur l’axe, et combien dure-t-elle ?'),
    X('Erdrotation, 24 Stunden.','Rotation, 24 hours.','La rotation, 24 heures.'),
    [X('Erdrevolution, 24 Stunden.','Revolution, 24 hours.','La révolution, 24 heures.'),
     X('Erdrotation, ein Jahr.','Rotation, one year.','La rotation, un an.'),
     X('Erdumlauf, ein Monat.','Orbit, one month.','L’orbite, un mois.')]],
   [X('Wie heisst der Umlauf um die Sonne, und wie lange dauert er?','What is the orbit around the Sun called, and how long does it take?','Comment s’appelle le tour du Soleil, et combien dure-t-il ?'),
    X('Erdrevolution, ein Jahr.','Revolution, one year.','La révolution, un an.'),
    [X('Erdrotation, ein Jahr.','Rotation, one year.','La rotation, un an.'),
     X('Erdrevolution, 24 Stunden.','Revolution, 24 hours.','La révolution, 24 heures.'),
     X('Erdneigung, ein halbes Jahr.','Tilt, half a year.','L’inclinaison, six mois.')]],
   [X('Woher kommt das Schaltjahr?','Where does the leap year come from?','D’où vient l’année bissextile ?'),
    X('Ein Umlauf dauert 365 Tage und knapp 6 Stunden; die Stunden werden alle vier Jahre zu einem Tag.',
     'One orbit takes 365 days and almost 6 hours; those hours add up to a day every four years.',
     'Un tour dure 365 jours et presque 6 heures.'),
    [X('Die Erde dreht sich manchmal langsamer.','The Earth sometimes turns more slowly.','La Terre tourne parfois plus lentement.'),
     X('Der Februar ist zu kurz geraten.','February came out too short.','Février est trop court.'),
     X('Die Erdachse kippt alle vier Jahre.','The axis tips every four years.','L’axe bascule tous les quatre ans.')]],
   [X('Wie stark ist die Erdachse geneigt?','How far is the Earth’s axis tilted?','De combien l’axe est-il incliné ?'),
    '23,4°',['0°','45°','66,6°']]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Rotation ist die Drehung, Revolution der Umlauf.','Rotation is the turn, revolution the orbit.','La rotation tourne, la révolution fait le tour.'),q[1]]);});

/* ---- Lernziel 9: Die Jahreszeiten (Blatt 9) ---- */
rztopic('rz-jahreszeiten',9,['Die Jahreszeiten','The seasons','Les saisons'],
 ['Die Erdachse ist um 23,4° geneigt und behält ihre Richtung das ganze Jahr. Darum ist im Juni die Nordhalbkugel der Sonne zugeneigt: die Sonne steht höher, die Strahlen treffen steiler, es wird Sommer. Ein halbes Jahr später ist es umgekehrt. Stünde die Achse senkrecht, gäbe es keine Jahreszeiten und überall gleich lange Tage.'+rzq(9,9),
  'The axis is tilted by 23.4° and keeps its direction all year. So in June the northern hemisphere leans towards the Sun: the Sun stands higher, the rays strike more steeply, and summer comes. Half a year later it is the other way round. With an upright axis there would be no seasons and days of equal length everywhere.'+rzq(9,9),
  'L’axe est incliné de 23,4° et garde sa direction toute l’année. En juin, l’hémisphère nord penche vers le Soleil.'+rzq(9,9)],
 lv=>{
  const F=[
   [X('Warum gibt es Jahreszeiten?','Why are there seasons?','Pourquoi y a-t-il des saisons ?'),
    X('Die Erdachse ist geneigt; mal ist die eine, mal die andere Halbkugel der Sonne zugeneigt.',
     'The axis is tilted; first one hemisphere leans towards the Sun, then the other.',
     'L’axe est incliné ; un hémisphère puis l’autre penche vers le Soleil.'),
    [X('Die Erde ist im Sommer näher bei der Sonne.','The Earth is closer to the Sun in summer.','La Terre est plus près du Soleil en été.'),
     X('Die Sonne brennt im Sommer stärker.','The Sun burns more strongly in summer.','Le Soleil chauffe plus fort en été.'),
     X('Die Erde dreht sich im Sommer schneller.','The Earth turns faster in summer.','La Terre tourne plus vite en été.')]],
   [X('Die Erdachse stünde senkrecht. Was wäre die Folge?','Suppose the axis stood upright. What would follow?','Si l’axe était droit, que se passerait-il ?'),
    X('Keine Jahreszeiten, und überall wären Tag und Nacht gleich lang.',
     'No seasons, and day and night would be equally long everywhere.',
     'Pas de saisons, et des jours et des nuits égaux partout.'),
    [X('Ewiger Sommer auf der ganzen Erde.','Endless summer everywhere.','Un été éternel partout.'),
     X('Die Jahreszeiten kämen doppelt so schnell.','The seasons would come twice as fast.','Les saisons iraient deux fois plus vite.'),
     X('Tag und Nacht wären überall 12 Stunden, aber die Jahreszeiten blieben.',
      'Day and night would be 12 hours everywhere, but the seasons would stay.',
      'Les jours seraient égaux, mais les saisons resteraient.')]],
   [X('Im Juni ist bei uns Sommer. Wie steht die Erde?','In June it is summer here. How does the Earth stand?','En juin c’est l’été chez nous. Comment la Terre est-elle placée ?'),
    X('Die Nordhalbkugel ist der Sonne zugeneigt.','The northern hemisphere leans towards the Sun.','L’hémisphère nord penche vers le Soleil.'),
    [X('Die Südhalbkugel ist der Sonne zugeneigt.','The southern hemisphere leans towards the Sun.','L’hémisphère sud penche vers le Soleil.'),
     X('Die Erde steht der Sonne am nächsten.','The Earth is closest to the Sun.','La Terre est au plus près du Soleil.'),
     X('Die Erdachse steht senkrecht.','The axis stands upright.','L’axe est droit.')]],
   [X('In Australien ist Weihnachten im Sommer. Warum?','In Australia Christmas falls in summer. Why?','En Australie, Noël tombe en été. Pourquoi ?'),
    X('Australien liegt auf der Südhalbkugel; sie ist im Dezember der Sonne zugeneigt.',
     'Australia lies in the southern hemisphere, which leans towards the Sun in December.',
     'L’Australie est dans l’hémisphère sud, tourné vers le Soleil en décembre.'),
    [X('Australien liegt näher am Äquator.','Australia lies closer to the equator.','L’Australie est plus près de l’équateur.'),
     X('Dort geht die Erde anders herum.','The Earth turns the other way there.','La Terre y tourne à l’envers.'),
     X('Dort zählt man die Monate anders.','They count the months differently there.','On y compte les mois autrement.')]]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Die Achse behält ihre Richtung das ganze Jahr.','The axis keeps its direction all year.','L’axe garde sa direction.'),q[1]]);});

/* ---- Lernziel 10: Tag- und Nachtlängen (Blatt 9) ---- */
rztopic('rz-taglaenge',10,['Tag- und Nachtlängen','Length of day and night','La durée du jour'],
 ['Am Äquator sind Tag und Nacht das ganze Jahr gleich lang, denn die Sonne steht dort immer ungefähr gleich hoch. Je näher ein Ort am Äquator liegt, desto kleiner sind die Unterschiede; je näher am Pol, desto grösser. An den Tagundnachtgleichen am 21.3. und am 23.9. sind sie überall gleich lang. Die Zahlen hier sind gerechnet, ohne Lichtbrechung; die verlängert den Tag um rund sieben Minuten.'+rzq(10,9),
  'At the equator day and night are equally long all year, because the Sun always stands about as high. The closer to the equator, the smaller the differences; the closer to the pole, the bigger. At the equinoxes on 21 March and 23 September they are equal everywhere. The figures here are computed without refraction, which lengthens the day by about seven minutes.'+rzq(10,9),
  'À l’équateur, le jour et la nuit sont égaux toute l’année.'+rzq(10,9)],
 lv=>{
  if(lv<=2){
   const F=[
    [X('Auf welchem Breitenkreis sind Tag und Nacht immer gleich lang?','On which parallel are day and night always equally long?','Sur quel parallèle le jour et la nuit sont-ils toujours égaux ?'),
     X('Auf dem Äquator, 0°.','On the equator, 0°.','Sur l’équateur, 0°.'),
     [X('Auf dem Wendekreis, 23,4°.','On the tropic, 23.4°.','Sur le tropique.'),
      X('Auf dem Polarkreis, 66,6°.','On the polar circle, 66.6°.','Sur le cercle polaire.'),
      X('Auf 45°, in der Mitte.','On 45°, halfway.','Sur 45°.')]],
    [X('Je näher ein Ort am Äquator liegt, desto …','The closer a place lies to the equator, the …','Plus un lieu est près de l’équateur, plus …'),
     X('kleiner sind die Unterschiede der Tag- und Nachtlängen.','smaller the differences in day and night length.','les écarts sont petits.'),
     [X('grösser sind die Unterschiede der Tag- und Nachtlängen.','bigger the differences in day and night length.','les écarts sont grands.'),
      X('länger ist der Tag das ganze Jahr.','longer the day all year.','le jour est long toute l’année.'),
      X('kürzer ist der Tag das ganze Jahr.','shorter the day all year.','le jour est court toute l’année.')]],
    [X('An welchen zwei Tagen sind Tag und Nacht überall gleich lang?','On which two days are day and night equal everywhere?','Quels deux jours le jour et la nuit sont-ils égaux partout ?'),
     X('Am 21. März und am 23. September.','On 21 March and 23 September.','Le 21 mars et le 23 septembre.'),
     [X('Am 21. Juni und am 21. Dezember.','On 21 June and 21 December.','Le 21 juin et le 21 décembre.'),
      X('Am 1. Januar und am 1. Juli.','On 1 January and 1 July.','Le 1er janvier et le 1er juillet.'),
      X('An den beiden Vollmonden im Frühling.','At the two full moons in spring.','Aux deux pleines lunes.')]]];
   const q=pick(F);
   return steps(rzWahl(q[0],q[1],q[2]),[X('Denk an die Zeichnung mit den vier Daten.','Think of the drawing with the four dates.','Pense au dessin avec les quatre dates.'),q[1]]);}
  const [datum,tag,dekl]=pick(RZ_DATEN);
  const b=pick([0,10,20,30,40,50,60,66.6,70]);
  const nord=Math.random()<0.5?1:-1;
  const breite=b*nord;
  const dauer=rzTagLaenge(breite,dekl);
  const soll=rzStd(dauer);
  if(lv===3){
   const falsch=[...new Set([dauer+2,dauer-2,24-dauer].map(v=>rzStd(Math.max(0,Math.min(24,v)))))]
    .filter(x=>x!==soll).slice(0,3);
   return steps(rzWahl(X('Wie lang ist der Tag am ','How long is the day on ','Quelle est la durée du jour le ')
     +datum+' '+X('auf','at','à')+' '+breiteText(breite,false)+'?',soll,falsch),
    [X('Am Äquator sind es immer rund 12 Stunden; gegen den Pol wird der Unterschied grösser.',
      'At the equator it is always about 12 hours; towards the pole the difference grows.',
      'À l’équateur, environ 12 heures.'),soll]);}
  const it={type:'input',tippen:true,
   prompt:X('Wie lang ist der Tag am ','How long is the day on ','Quelle est la durée du jour le ')+datum+' '
    +X('auf','at','à')+' '+breiteText(breite,false)+'?\n'
    +X('Schreibe zum Beispiel 16 h oder 8 h 30 min.','Write for example 16 h or 8 h 30 min.','Écris par exemple 16 h.'),
   answer:soll,accept:[soll,soll.replace(' h',''),soll.replace(/\s/g,'')]};
  return steps(it,[X('Nördlich des Äquators ist der Tag im Juni lang und im Dezember kurz.',
    'North of the equator the day is long in June and short in December.','Au nord, le jour est long en juin.'),
   X('Die Zeichnung auf deinem Blatt zeigt genau diese vier Daten.','The drawing on your sheet shows these four dates.','Le dessin de ta fiche montre ces quatre dates.'),
   soll]);});

/* ---- Zusatz vom Blatt 9: Wendekreise und Polarkreis ---- */
rztopic('rz-wendekreise',0,['Wendekreise und Polarkreis','Tropics and polar circle','Tropiques et cercle polaire'],
 ['Im Lauf eines Jahres wandert die Sonne scheinbar zwischen den Wendekreisen hin und her, von 23,4° Nord am 21. Juni bis 23,4° Süd am 21. Dezember. Dort steht sie einmal im Jahr genau im Zenit, senkrecht über dem Kopf. Jenseits des Polarkreises bei 66,6° geht die Sonne im Sommer wochenlang nicht unter: Polartag. Im Winter geht sie dort nicht auf: Polarnacht. Die beiden Zahlen gehören zusammen, denn 66,6° = 90° − 23,4°.'+rzzusatz,
  'Through the year the Sun appears to wander between the tropics, from 23.4° north on 21 June to 23.4° south on 21 December. There it stands in the zenith once a year, straight overhead. Beyond the polar circle at 66.6° the Sun does not set for weeks in summer: polar day. In winter it does not rise: polar night. The two numbers belong together, since 66.6° = 90° − 23.4°.'+rzzusatz,
  'Au cours de l’année, le Soleil se déplace entre les tropiques. Au-delà du cercle polaire, il ne se couche pas en été.'+rzzusatz],
 lv=>{
  const F=[
   [X('Zwischen welchen Breitenkreisen wandert die Sonne scheinbar hin und her?','Between which parallels does the Sun appear to wander?','Entre quels parallèles le Soleil se déplace-t-il ?'),
    X('Zwischen 23,4° Nord und 23,4° Süd, den beiden Wendekreisen.','Between 23.4° north and 23.4° south, the two tropics.','Entre 23,4° nord et 23,4° sud.'),
    [X('Zwischen den beiden Polarkreisen bei 66,6°.','Between the two polar circles at 66.6°.','Entre les deux cercles polaires.'),
     X('Zwischen Nordpol und Südpol.','Between the North Pole and the South Pole.','Entre les deux pôles.'),
     X('Zwischen 45° Nord und 45° Süd.','Between 45° north and 45° south.','Entre 45° nord et 45° sud.')]],
   [X('Was geschieht am Polarkreis im Sommer?','What happens at the polar circle in summer?','Que se passe-t-il au cercle polaire en été ?'),
    X('Die Sonne geht einen Tag lang nicht unter: Polartag.','The Sun does not set for a whole day: polar day.','Le Soleil ne se couche pas : jour polaire.'),
    [X('Die Sonne geht einen Tag lang nicht auf.','The Sun does not rise for a whole day.','Le Soleil ne se lève pas.'),
     X('Tag und Nacht sind gleich lang.','Day and night are equally long.','Le jour et la nuit sont égaux.'),
     X('Die Sonne steht im Zenit.','The Sun stands in the zenith.','Le Soleil est au zénith.')]],
   [X('Auf welchem Breitenkreis liegt der Polarkreis?','On which parallel does the polar circle lie?','Sur quel parallèle se trouve le cercle polaire ?'),
    '66,6°',['23,4°','45°','90°']],
   [X('Wie hängen 23,4° und 66,6° zusammen?','How do 23.4° and 66.6° belong together?','Quel lien entre 23,4° et 66,6° ?'),
    X('66,6° = 90° − 23,4°; die Neigung der Achse bestimmt beide Kreise.',
     '66.6° = 90° − 23.4°; the tilt of the axis sets both circles.',
     '66,6° = 90° − 23,4° ; l’inclinaison fixe les deux cercles.'),
    [X('Sie haben nichts miteinander zu tun.','They have nothing to do with each other.','Aucun lien.'),
     X('66,6° ist das Dreifache von 23,4°.','66.6° is three times 23.4°.','66,6° est le triple de 23,4°.'),
     X('Zusammen ergeben sie 180°.','Together they make 180°.','Ensemble ils font 180°.')]],
   [X('Wo steht die Sonne am 21. Juni im Zenit?','Where does the Sun stand in the zenith on 21 June?','Où le Soleil est-il au zénith le 21 juin ?'),
    X('Auf dem nördlichen Wendekreis, 23,4° N.','On the northern tropic, 23.4° N.','Sur le tropique nord, 23,4° N.'),
    [X('Auf dem Äquator.','On the equator.','Sur l’équateur.'),
     X('Auf dem südlichen Wendekreis.','On the southern tropic.','Sur le tropique sud.'),
     X('Auf dem Nordpol.','On the North Pole.','Au pôle Nord.')]]];
  const q=pick(F);
  const it=rzWahl(q[0],q[1],lv<=2?shuffle(q[2]).slice(0,2):q[2]);
  return steps(it,[X('Die Neigung der Achse ist 23,4°; davon hängen beide Kreise ab.',
    'The tilt is 23.4°; both circles follow from it.','L’inclinaison est de 23,4°.'),q[1]]);});
