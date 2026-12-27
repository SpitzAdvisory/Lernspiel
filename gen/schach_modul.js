/* ============================================================
   SPITZ Lernen — Schach: das Modul
   ============================================================
   Vier Wege hinein: Lektion, Üben, Spielen, Sammlung. Dazu die
   Einstufung, die die App selbst führt.

   Der Fortschritt liegt am Profil unter `schach` und wird mit den
   übrigen Profildaten gespeichert; er wird nicht aus den
   Laufprotokollen gerechnet, weil eine Schachpartie kein Lauf ist. */

function schStand0(){
 return {stufe:0, lektion:0, erledigt:{},
  aufgabe:{r:800,rd:350,sigma:0.06}, partie:{r:800,rd:350,sigma:0.06},
  wiederholung:[], partien:0, fehlerArten:{}, letzte:'', stunden:0,
  ansicht:'oben', zeit:'ohne', gesehen:{}};}
function schStandVon(p){
 const prof=(S.profiles||[]).find(x=>x.id===p.id)||p;
 return Object.assign(schStand0(),prof.schach||{});}
async function schStandSichern(p,neu){
 const prof=(S.profiles||[]).find(x=>x.id===p.id);
 if(!prof)return;
 prof.schach=Object.assign(schStandVon(p),neu);
 try{await saveProfiles();}catch(_){}}

/* Das Alter aus dem Geburtsdatum des Profils, für den Altersvergleich. */
function schAlter(p){
 const g=p&&p.geb;
 if(!g)return null;
 const d=new Date(g);
 if(isNaN(d))return null;
 return Math.floor((Date.now()-d.getTime())/31557600000);}

/* ---- Die Aufgaben ----
   Geladen wird nur das Band, das zum Können passt. Ein Band ist rund
   250 KB; die ganze Sammlung wäre 2.7 MB und läge zu 90 Prozent
   ungenutzt im Speicher. */
const SCH_BAENDER={};
let SCH_BANDINDEX=null;
async function schBandLaden(r){
 if(!SCH_BANDINDEX){
  try{SCH_BANDINDEX=await (await fetch('schach/aufgaben/index.json')).json();}
  catch(e){SCH_BANDINDEX={baender:{}};}}
 const schluessel=Object.keys(SCH_BANDINDEX.baender||{}).map(Number).sort((a,b)=>a-b);
 if(!schluessel.length)return [];
 const b=schluessel.reduce((a,c)=>Math.abs(c*100-r)<Math.abs(a*100-r)?c:a);
 if(SCH_BAENDER[b])return SCH_BAENDER[b];
 try{
  const d=await (await fetch('schach/aufgaben/'+SCH_BANDINDEX.baender[b].d)).json();
  SCH_BAENDER[b]=d.a||[];
 }catch(e){SCH_BAENDER[b]=[];}
 return SCH_BAENDER[b];}

/* Eine Aufgabe nahe am Können und, wenn möglich, zum gesuchten Motiv.
   Lichess bewertet jede Aufgabe mit Glicko-2 und behandelt jeden
   Lösungsversuch als Partie zwischen Kind und Aufgabe; die App tut
   dasselbe. Die Trefferquote soll bei 75 bis 85 Prozent liegen. */
async function schAufgabeWaehlen(stand,motiv,abstand){
 const r=stand.aufgabe.r;
 const band=await schBandLaden(r);
 if(!band.length)return null;
 const d=abstand||150;
 let passend=band.filter(a=>Math.abs(a.r-r)<=d&&(!motiv||a.t.indexOf(motiv)>=0));
 if(!passend.length&&motiv)passend=band.filter(a=>a.t.indexOf(motiv)>=0);
 if(!passend.length)passend=band.filter(a=>Math.abs(a.r-r)<=d*2);
 if(!passend.length)passend=band;
 const frisch=passend.filter(a=>!stand.gesehen[a.i]);
 const w=(frisch.length?frisch:passend);
 return w[Math.floor(Math.random()*w.length)];}

/* Eine Lichess-Aufgabe beginnt mit dem Zug des Gegners: die FEN ist
   die Stellung davor, der erste Zug der Liste wird ausgeführt, und
   erst dann ist das Kind dran. */
function schAufgabeStellen(a){
 const S0=schStellung(a.f);
 const zuege=a.m.trim().split(/\s+/);
 const ersterZug=schAusUci(S0,zuege[0]);
 if(ersterZug)schZiehen(S0,ersterZug);
 return {stellung:S0,loesung:zuege.slice(1),seite:S0.amZug,vorzug:ersterZug};}

/* ---- Die Lektion ----
   Begriff, geführte Übung, eigene Übung, Partie, Nachbesprechung. */
function schLektionen(stufe){
 const st=SCH_STUFE.find(x=>x.nr===stufe)||SCH_STUFE[0];
 return st.themen.map((th,i)=>({nr:i,thema:th,stufe:stufe,
  begriff:SCH_BEGRIFF[th]||null,
  endspiel:SCH_ENDSPIELE.find(e=>e.id===th)||null}));}

/* ---- Die Zugkritik im Spiel ----
   Zuerst Stockfish, wenn er da ist; sonst die eigene Engine. Das
   Urteil folgt in beiden Fällen den Lichess-Schwellen. */
async function schBewertung(fen,tiefe){
 const sf=await schSfAnalyse(fen,tiefe||12,1);
 if(sf&&sf.linien.length){
  const L=sf.linien[0];
  return {cp:L.cp,matt:L.matt,bester:sf.bester,quelle:'stockfish',pv:L.pv};}
 const S0=schStellung(fen);
 const liste=schZugListe(S0,3);
 if(!liste.length)return null;
 const seite=S0.amZug;
 const w=liste[0].wert;
 if(Math.abs(w)>=SCH_MATT-50)
  return {cp:null,matt:seite*Math.sign(w)*Math.ceil((SCH_MATT-Math.abs(w))/2),
   bester:schUci(liste[0].zug),quelle:'eigen'};
 return {cp:seite*w,matt:null,bester:schUci(liste[0].zug),quelle:'eigen'};}

/* Das Motiv hinter einem Zug, so weit es sich aus der Stellung
   ablesen lässt. Es trägt den abgestuften Hinweis. */
function schMotivErkennen(S,zug){
 const vor=schStellung(schFen(S));
 const seite=S.amZug;
 schZiehen(vor,schAusUci(vor,schUci(zug))||zug);
 const nachher=vor;
 const st=schStand(nachher);
 if(st.ende==='matt')return 'matt';
 /* Doppelangriff: die gezogene Figur greift zwei wertvolle an. */
 const ziele=[];
 for(const g of schZuege(nachher,zug.nach)||[]){
  if(g.schlag&&Math.abs(g.schlag)>=SCH_S)ziele.push(g);}
 nachher.amZug=-nachher.amZug;
 const angriffe=schZuege(nachher,zug.nach).filter(g=>g.schlag&&Math.abs(g.schlag)>=SCH_S);
 nachher.amZug=-nachher.amZug;
 if(angriffe.length>=2)return Math.abs(zug.figur)===SCH_S?'gabel':'doppelangriff';
 if(schImSchach(nachher,-seite))return 'schach';
 if(zug.schlag)return 'schlagen';
 return '';}

/* ---- Die Einstufung ----
   Zwei Zahlen, getrennt geführt: eine aus den Aufgaben, eine aus den
   Partien. Sie laufen nachweislich auseinander, darum wird keine
   daraus gemittelt. Gezeigt wird ein Bereich, nie eine Zahl. */
function schEinstufung(stand,p,spr){
 const a=schBereich(stand.aufgabe), g=schBereich(stand.partie);
 const alter=schAlter(p);
 return {aufgabe:a,partie:g,
  klasse:schKlasse(g.mitte,spr),
  alter:alter?schAltersband(alter,g.mitte,spr):null,
  sicher:a.sicher&&g.sicher,
  partien:stand.partien};}

/* Der Vorschlag, woran als Nächstes zu arbeiten ist: das Motiv, das am
   häufigsten misslingt. Das ist der Coach-Teil. */
function schMassnahme(stand,spr){
 const X=(d,e,f)=>({de:d,en:e,fr:f}[spr]||d);
 const arten=Object.entries(stand.fehlerArten||{}).sort((a,b)=>b[1]-a[1]);
 if(!arten.length)return X('Spiel ein paar Partien, dann sehe ich mehr.',
  'Play a few games and I will see more.','Joue quelques parties.');
 const [motiv,n]=arten[0];
 const b=SCH_BEGRIFF[motiv];
 const name=b?(b[spr]||b.de):motiv;
 return X('Am häufigsten geht die '+name+' daneben ('+n+' mal). Darauf üben wir als Nächstes.',
  'The '+name+' goes wrong most often ('+n+' times). That is next.',
  'C’est '+name+' qui échoue le plus souvent ('+n+' fois).');}

/* ---- Die Sprachsteuerung ----
   Die Erkennung läuft über die Weberkennung des Geräts und wird auf
   die legalen Züge eingeschränkt: aus allem, was ankommt, wird der
   Zug gewählt, der am besten passt, und bei Unklarheit wird gefragt.
   Nie wird ein Zug ohne Rückfrage gespielt, wenn die Erkennung
   unsicher ist — ein falsch gespielter Zug ist schlimmer als eine
   Nachfrage. */
const SCH_SPRACHWORT={
 de:{figur:{bauer:1,springer:2,pferd:2,ross:2,läufer:3,laeufer:3,turm:4,dame:5,königin:5,koenigin:5,könig:6,koenig:6},
  rochade:{'kurze rochade':'kurz','kleine rochade':'kurz','lange rochade':'lang','grosse rochade':'lang','rochade':'kurz'},
  felder:{anna:'a',bella:'b',cesar:'c',cäsar:'c',david:'d',eva:'e',felix:'f',gustav:'g',hector:'h',hektor:'h'},
  zahlen:{eins:1,zwei:2,drei:3,vier:4,fünf:5,fuenf:5,sechs:6,sieben:7,acht:8}},
 en:{figur:{pawn:1,knight:2,horse:2,bishop:3,rook:4,castle:4,queen:5,king:6},
  rochade:{'short castle':'kurz','castle short':'kurz','kingside castle':'kurz',
   'long castle':'lang','castle long':'lang','queenside castle':'lang','castle':'kurz'},
  felder:{alpha:'a',alfa:'a',bravo:'b',charlie:'c',delta:'d',echo:'e',foxtrot:'f',golf:'g',hotel:'h',
   anna:'a',bella:'b',cesar:'c',david:'d',eva:'e',felix:'f',gustav:'g',hector:'h'},
  zahlen:{one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8}},
 fr:{figur:{pion:1,cavalier:2,fou:3,tour:4,dame:5,reine:5,roi:6},
  rochade:{'petit roque':'kurz','grand roque':'lang',roque:'kurz'},
  felder:{anna:'a',bella:'b',cesar:'c',césar:'c',david:'d',eva:'e',felix:'f',gustav:'g',hector:'h'},
  zahlen:{un:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8}}};

/* Aus dem Gehörten einen Zug machen. Zurück kommt eine Liste mit
   Zuversicht, nicht ein Zug: die Entscheidung trifft das Kind. */
function schSpracheDeuten(S,text,spr){
 const W=SCH_SPRACHWORT[spr]||SCH_SPRACHWORT.de;
 let t=' '+String(text).toLowerCase().replace(/[.,;!?]/g,' ').replace(/\s+/g,' ')+' ';
 const zuege=schZuege(S);
 const treffer=[];
 /* Rochade zuerst: sie hat eigene Wörter und kein Zielfeld. */
 for(const [wort,art] of Object.entries(W.rochade))
  if(t.indexOf(' '+wort+' ')>=0){
   const z=zuege.find(x=>x.art===art);
   if(z)return [{zug:z,sicher:0.95,wie:wort}];}
 /* Buchstabierte Felder: «Cesar vier» wird zu c4. */
 for(const [wort,b] of Object.entries(W.felder))
  t=t.replace(new RegExp(' '+wort+' ','g'),' '+b+' ');
 for(const [wort,n] of Object.entries(W.zahlen))
  t=t.replace(new RegExp(' '+wort+' ','g'),' '+n+' ');
 t=t.replace(/([a-h]) ([1-8])/g,'$1$2');
 /* Welche Figur? */
 let figur=0;
 for(const [wort,f] of Object.entries(W.figur))
  if(t.indexOf(' '+wort+' ')>=0||t.indexOf(' '+wort)>=0){figur=f;break;}
 /* Welches Zielfeld? */
 const felder=(t.match(/\b[a-h][1-8]\b/g)||[]);
 for(const z of zuege){
  let p=0;
  const ziel=schName(z.nach), von=schName(z.von);
  if(felder.includes(ziel))p+=0.6;
  if(felder.includes(von))p+=0.25;
  if(figur&&Math.abs(z.figur)===figur)p+=0.35;
  else if(figur)p-=0.4;
  if(p>0.5)treffer.push({zug:z,sicher:Math.min(0.99,p),wie:schSan(S,z,spr)});}
 treffer.sort((a,b)=>b.sicher-a.sicher);
 /* Zwei gleich gute Treffer heissen: nachfragen. */
 if(treffer.length>1&&treffer[0].sicher-treffer[1].sicher<0.1)
  treffer.forEach(x=>x.sicher=Math.min(x.sicher,0.6));
 return treffer.slice(0,4);}

/* Ein Zug als Satz, zum Vorlesen. */
function schZugSprechen(S,z,spr){
 const N=SCH_NAME[spr]||SCH_NAME.de;
 if(z.art==='kurz')return {de:'kurze Rochade',en:'short castle',fr:'petit roque'}[spr]||'kurze Rochade';
 if(z.art==='lang')return {de:'lange Rochade',en:'long castle',fr:'grand roque'}[spr]||'lange Rochade';
 const f=N[Math.abs(z.figur)];
 const feld=schName(z.nach).split('');
 const buch=SCH_BUCHSTABEN[feld[0]];
 return f+' '+buch+' '+feld[1];}
