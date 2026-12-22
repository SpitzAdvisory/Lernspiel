
/* ================= Räume und Zeiten: Die Erde =================
   Gebaut zu den zehn Lernzielen der RZ-Pruefung vom 8. Januar 2027
   (S1d, «Die Erde: Gestalt und Orientierung, Teil 4»), Arbeitsblaetter
   6 bis 9. Die Nummern der Blaetter stehen in ihren Fusszeilen; die
   Dateinamen der Abgabe sind durchwegs um eins verschoben.

   Dazu zwei Themen, die nicht auf der Pruefungsliste stehen und darum
   als solche gekennzeichnet sind: die Wendekreise und der Polarkreis
   vom Blatt 9, und die Karte selbst - Projektion, Flaechentreue und die
   Grenzen einer jeden Karte.

   Die Aufgaben werden erzeugt und nicht fest hinterlegt. Ein
   erschoepfter Vorrat kostete Johannes im Dezember 500 Muenzen, weil
   die Muenzregel wiederholte Aufgaben fuer Schummeln hielt. */

const RZT=[];
/* Wird weiter unten belegt; die Umhuellung liest sie erst beim Spielen. */
var RZ_REP_G=null;
/* Jede zehnte Aufgabe ist Repetition aus den frueheren Teilen. So
   verlangt es Urs, und so bleibt der Stoff von Teil 1 bis 3 wach,
   ohne dass das Kind ein eigenes Spiel dafuer waehlen muss. */
const RZ_REPETITION=0.10;
function rztopic(id,lz,n,c,g,o){
 o=o||{};
 const gg=o.keineRep?g:(lv,x)=>(Math.random()<RZ_REPETITION&&RZ_REP_G)?RZ_REP_G(lv,x):g(lv,x);
 RZT.push(Object.assign({id,y:8,a:1,n,c,terms:[],g:gg,lz:lz||0},o));}
/* Der Hinweis unter jeder Erklaerung: woher das Lernziel stammt. */
const rzq=(lz,ab)=>X(' (Lernziel '+lz+' der Prüfung vom 8. Januar 2027, Arbeitsblatt '+ab+'.)',
 ' (Learning goal '+lz+' of the test on 8 January 2027, worksheet '+ab+'.)',
 ' (Objectif '+lz+' du test du 8 janvier 2027, fiche '+ab+'.)');
const rzzusatz=X(' (Nicht auf der Prüfungsliste; es steht auf deinem Arbeitsblatt und gehört zum Stoff.)',
 ' (Not on the test list; it is on your worksheet and belongs to the material.)',
 ' (Pas sur la liste du test ; cela figure sur ta fiche.)');

/* ---------- Die Karte, aus der die Aufgaben kommen ---------- */
function rzPack(id){return (typeof PACKS!=='undefined'&&PACKS[id])||null;}
function rzFeld(packId,layer,filter){
 const P=rzPack(packId);if(!P)return null;
 const L=P.layers.find(x=>x.id===layer);if(!L||!L.f.length)return null;
 const f=L.f.filter(x=>x.x!=null&&(!filter||filter(x)));
 return f.length?{P,L,f}:null;}
/* Ein Ort mit seinen gerechneten Koordinaten. */
function rzOrt(packId,layer,filter){
 const q=rzFeld(packId,layer,filter);if(!q)return null;
 const f=pick(q.f);
 const ll=kartenOrt(q.P,f.x,f.y);if(!ll)return null;
 return {P:q.P,f,lat:ll[0],lon:ll[1]};}
/* Eine Karte als Bild unter der Frage. */
function rzKarte(P,o){
 o=o||{};
 const mv=mapView(P,Object.assign({faint:true,gitter:o.gitter!==false?(o.gitter||true):false},o.view||{}));
 if(o.marke){const g=sv('g');
  const pt=ortKarte(P,o.marke[0],o.marke[1]);
  if(pt){const c=sv('circle',{cx:pt[0],cy:pt[1],r:5,class:'tapdot',fill:'#C8322B'});
   mv.el.querySelector('svg g').append(c);}}
 return mv.el;}

/* ---------- Zonenzeiten ----------
   Standardzeit ohne Sommerzeit, so wie der Atlas und das Arbeitsblatt
   sie fuehren. Die Sommerzeit bleibt bewusst draussen: das Blatt
   rechnet mit der Zonenzeit, und zwei Regeln auf einmal verwirren.
   Halbe Stunden sind eigens aufgenommen, weil Teheran und Indien auf
   dem Blatt vorkommen. */
const RZ_ZONEN=[
 ['Bern',1],['Zürich',1],['Berlin',1],['Paris',1],['Madrid',1],['Rom',1],['Wien',1],
 ['Oslo',1],['Stockholm',1],['Warschau',1],['Prag',1],['Amsterdam',1],
 ['London',0],['Dublin',0],['Lissabon',0],['Reykjavík',0],
 ['Athen',2],['Helsinki',2],['Kairo',2],['Kapstadt',2],['Johannesburg',2],
 ['Moskau',3],['Nairobi',3],['Teheran',3.5],
 ['Dubai',4],['Neu-Delhi',5.5],['Dhaka',6],['Bangkok',7],['Jakarta',7],
 ['Peking',8],['Schanghai',8],['Singapur',8],['Manila',8],['Perth',8],
 ['Tokio',9],['Seoul',9],['Sydney',10],['Canberra',10],['Melbourne',10],
 ['Wellington',12],['Apia',13],
 ['New York',-5],['Washington',-5],['Toronto',-5],['Ottawa',-5],['Havanna',-5],
 ['Chicago',-6],['Mexiko-Stadt',-6],['Denver',-7],['Los Angeles',-8],
 ['San Francisco',-8],['Vancouver',-8],['Anchorage',-9],['Honolulu',-10],
 ['Lima',-5],['Bogotá',-5],['Santiago de Chile',-4],['Buenos Aires',-3],
 ['São Paulo',-3],['Brasília',-3],['Montevideo',-3]];
function rzZone(){return pick(RZ_ZONEN);}
function rzZonePaar(){
 let a=rzZone(),b=rzZone(),k=0;
 while((b[1]===a[1])&&k++<30)b=rzZone();
 return [a,b];}
const rzOff=v=>(v>=0?'+':'−')+(Number.isInteger(v)?Math.abs(v):Math.floor(Math.abs(v))+':'+pad(Math.round((Math.abs(v)%1)*60)));
const rzUtc=v=>'UTC '+rzOff(v);
function rzUhr(h,m){h=((h%24)+24)%24;return pad(h)+':'+pad(m||0);}
/* Eine Zeit um Stunden verschieben, mit dem Tag dazu. */
function rzSchieben(h,m,d){
 const t=h*60+m+Math.round(d*60);
 const tag=Math.floor(t/1440);
 const r=((t%1440)+1440)%1440;
 return {h:Math.floor(r/60),m:r%60,tag};}
const rzTagText=t=>t===0?'':t>0?X(' (am nächsten Tag)',' (next day)',' (le lendemain)')
 :X(' (am Vortag)',' (previous day)',' (la veille)');

/* ---------- Tageslänge ----------
   Gerechnet, nicht abgeschrieben: die Stundenwinkelgleichung
   cos(w) = −tan(Breite)·tan(Deklination). Das ist die geometrische
   Tageslaenge ohne Lichtbrechung und ohne die Scheibe der Sonne; die
   beiden verlaengern den Tag um rund sieben Minuten. Gerundet wird auf
   eine Viertelstunde, damit die Zahl nicht genauer tut als sie ist. */
const RZ_SCHIEF=23.44;
function rzDekl(tag){
 /* Naeherung nach dem Tag im Jahr; am Sonnenwende- und Tagundnachtgleiche-
    Datum trifft sie auf Zehntelgrad. */
 return -RZ_SCHIEF*Math.cos(2*Math.PI*(tag+10)/365.24);}
function rzTagLaenge(breite,dekl){
 const b=breite*Math.PI/180, d=dekl*Math.PI/180;
 const c=-Math.tan(b)*Math.tan(d);
 if(c<=-1)return 24; if(c>=1)return 0;
 return 2*Math.acos(c)*180/Math.PI/15;}
const RZ_DATEN=[['21.6.',172,RZ_SCHIEF],['21.12.',355,-RZ_SCHIEF],
 ['21.3.',80,0],['23.9.',266,0]];
const rzStd=v=>{const q=Math.round(v*4)/4;const h=Math.floor(q);const m=Math.round((q-h)*60);
 return m?h+' h '+m+' min':h+' h';};

/* ---------- Was jede Stufe fragt ----------
   Stufe 1 und 2 pruefen die Begriffe, Stufe 3 und 4 rechnen mit frischen
   Zahlen, Stufe 5 unterscheidet eine vollstaendige Erklaerung von einer
   fast richtigen. Ein freier Erklaertext liesse sich nicht zuverlaessig
   bewerten; die Auswahl zwingt zum Lesen des Unterschieds. */
function rzWahl(frage,richtig,falsch,o){return choiceItem(frage,richtig,falsch,o||{});}
