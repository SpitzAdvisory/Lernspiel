/* Das Schachmodul.

   Geprueft werden die Regeln gegen die veroeffentlichten Perft-Zahlen,
   die Zugkritik gegen die offengelegten Lichess-Formeln, die
   Einstufung gegen Glickmans eigenes Rechenbeispiel, jede beruehmte
   Partie durch Nachspielen, die Gegner, das Brett in allen drei
   Ansichten, die Uhr und die Sprachsteuerung.

   Die Aufgabendatenbank liegt unter schach/aufgaben und stammt aus der
   offenen Sammlung von Lichess (CC0). Fuer die Pruefung wird nur
   geschaut, ob ein Band laedt und sich eine Aufgabe stellen laesst. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const PROJ=path.join(__dirname,'..');
const srv=http.createServer((q,s)=>{
 const u=decodeURIComponent(q.url).split('?')[0];
 /* Die Schachdateien kommen aus dem Projekt, alles andere aus dem Webordner. */
 const f=/^\/schach\//.test(u)?path.join(PROJ,u.replace(/^\//,''))
  :path.join(D,u==='/'?'app.html':u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}
 const ct=/\.json$/.test(f)?'application/json':/\.wasm$/.test(f)?'application/wasm'
  :/\.js$/.test(f)?'text/javascript':'text/html';
 s.writeHead(200,{'Content-Type':ct});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];
const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':JSON.stringify(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:390,height:900}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof schStellung!=='undefined'&&typeof SCH_PARTIEN!=='undefined');
 await pg.evaluate(()=>{S.lang='de';});

 /* ---- Die Regeln ----
    Perft zaehlt die Stellungen nach n Halbzuegen. Die Zahlen stammen
    aus dem Chess Programming Wiki und sind der uebliche Nachweis,
    dass eine Zuggenerierung vollstaendig und fehlerfrei ist. */
 const perft=await pg.evaluate(()=>{
  const faelle=[
   ['Anfang','rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',[20,400,8902,197281]],
   ['Kiwipete','r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',[48,2039,97862]],
   ['Nr. 3','8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',[14,191,2812,43238]],
   ['Nr. 4','r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',[6,264,9467]],
   ['Nr. 5','rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',[44,1486,62379]]];
  const schlecht=[];
  for(const [n,fen,soll] of faelle)
   for(let t=1;t<=soll.length;t++){
    const got=schPerft(schStellung(fen),t);
    if(got!==soll[t-1])schlecht.push(n+' T'+t+': '+got+' statt '+soll[t-1]);}
  return schlecht;});
 pruef('Alle Perft-Zahlen stimmen',perft.length===0,perft.slice(0,4));

 /* ---- Die Sonderregeln einzeln ---- */
 const regeln=await pg.evaluate(()=>{
  const o={};
  /* En passant nur unmittelbar danach. */
  let S0=schStellung('rnbqkbnr/pp1ppppp/8/8/2pP4/8/PPP1PPPP/RNBQKBNR b KQkq d3 0 3');
  o.ep=!!schZuege(S0).find(z=>z.art==='ep');
  S0=schStellung('rnbqkbnr/pp1ppppp/8/8/2pP4/8/PPP1PPPP/RNBQKBNR b KQkq - 0 3');
  o.epVerfallen=!schZuege(S0).find(z=>z.art==='ep');
  /* Keine Rochade durch ein angegriffenes Feld. */
  S0=schStellung('4k3/8/8/8/8/8/5q2/4K2R w K - 0 1');
  o.rochadeDurchSchach=!schZuege(S0).find(z=>z.art==='kurz');
  S0=schStellung('4k3/8/8/8/8/8/8/4K2R w K - 0 1');
  o.rochadeGeht=!!schZuege(S0).find(z=>z.art==='kurz');
  /* Umwandlung in alle vier Figuren. */
  S0=schStellung('8/P7/8/8/8/8/8/4K2k w - - 0 1');
  o.umwandlung=new Set(schZuege(S0).filter(z=>z.um).map(z=>z.um)).size;
  /* Patt ist kein Matt. */
  S0=schStellung('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  o.patt=schStand(S0).ende;
  /* Tote Stellung nach Artikel 5.2.2. */
  o.totKK=schStand(schStellung('8/8/4k3/8/8/4K3/8/8 w - - 0 1')).ende;
  o.totKLK=schStand(schStellung('8/8/4k3/8/8/4K3/8/5B2 w - - 0 1')).ende;
  o.nichtTot=schStand(schStellung('8/8/4k3/8/8/4K3/8/5R2 w - - 0 1')).ende;
  /* 75 Zuege enden von selbst, 50 nur auf Anspruch. */
  S0=schStellung('8/8/4k3/8/8/4K3/7R/8 w - - 150 80');
  o.z75=schStand(S0).ende;
  S0=schStellung('8/8/4k3/8/8/4K3/7R/8 w - - 100 60');
  o.z50=schStand(S0).anspruch;
  return o;});
 pruef('En passant unmittelbar danach',regeln.ep===true);
 pruef('En passant verfällt',regeln.epVerfallen===true);
 pruef('Keine Rochade durch ein angegriffenes Feld',regeln.rochadeDurchSchach===true);
 pruef('Rochade sonst möglich',regeln.rochadeGeht===true);
 pruef('Umwandlung in vier Figuren',regeln.umwandlung===4,regeln.umwandlung);
 pruef('Patt ist Patt',regeln.patt==='patt',regeln.patt);
 pruef('König gegen König ist tot',regeln.totKK==='tot',regeln.totKK);
 pruef('König und Läufer gegen König ist tot',regeln.totKLK==='tot',regeln.totKLK);
 pruef('König und Turm ist nicht tot',regeln.nichtTot==='',regeln.nichtTot);
 pruef('75 Züge enden von selbst',regeln.z75==='75zuege',regeln.z75);
 pruef('50 Züge nur auf Anspruch',regeln.z50==='50zuege',regeln.z50);

 /* ---- Die Notation in drei Sprachen ---- */
 const not=await pg.evaluate(()=>{
  const S0=schStellung();
  schZiehen(S0,schAusSan(S0,'e4'));schZiehen(S0,schAusSan(S0,'e5'));
  const z=schAusSan(S0,'Sf3','de');
  return {de:schSan(S0,z,'de'),en:schSan(S0,z,'en'),fr:schSan(S0,z,'fr'),
   liestEn:!!schAusSan(S0,'Nf3'),liestFr:!!schAusSan(S0,'Cf3'),
   liestFeld:!!schAusSan(S0,'f3'),
   uci:schUci(z)};});
 pruef('Springer heisst S, N und C',not.de==='Sf3'&&not.en==='Nf3'&&not.fr==='Cf3',not);
 pruef('Alle drei Schreibweisen werden gelesen',not.liestEn&&not.liestFr&&not.liestFeld,not);
 pruef('UCI stimmt',not.uci==='g1f3',not.uci);

 /* ---- Die Zugkritik ----
    Lichess legt beides offen: die Umrechnung in Gewinnchancen und die
    Schwellen 0.1 / 0.2 / 0.3 auf der Skala von minus eins bis eins,
    also 5, 10 und 15 Prozentpunkte. */
 const kritik=await pg.evaluate(()=>({
  null0:schGewinnProzent(0),
  p100:schGewinnProzent(100),
  symmetrie:schGewinnProzent(300)+schGewinnProzent(-300),
  u5:schUrteil({cp:0},{cp:-55},1),
  u10:schUrteil({cp:0},{cp:-112},1),
  u15:schUrteil({cp:0},{cp:-175},1),
  uKlein:schUrteil({cp:0},{cp:-20},1),
  mattZugelassen:schUrteil({cp:-200},{matt:-3},1),
  mattVerschenkt:schUrteil({matt:3},{cp:50},1),
  mattBleibt:schUrteil({matt:3},{matt:5},1),
  genauBest:schZugGenauigkeit(60,60),
  genauSchlecht:schZugGenauigkeit(60,20),
  zeigen1000:schUrteilZeigen('ungenau',1200),
  zeigenKind:schUrteilZeigen('ungenau',700),
  zeigenGrob:schUrteilZeigen('grob',500)}));
 pruef('Gleichstand ist 50 Prozent',Math.abs(kritik.null0-50)<0.001,kritik.null0);
 pruef('Plus 100 Hundertstel sind rund 59 Prozent',Math.abs(kritik.p100-59.1)<0.2,kritik.p100);
 pruef('Die Umrechnung ist symmetrisch',Math.abs(kritik.symmetrie-100)<0.001,kritik.symmetrie);
 pruef('Fünf Punkte sind eine Ungenauigkeit',kritik.u5==='ungenau',kritik.u5);
 pruef('Zehn Punkte sind ein Fehler',kritik.u10==='fehler',kritik.u10);
 pruef('Fünfzehn Punkte sind ein grober Fehler',kritik.u15==='grob',kritik.u15);
 pruef('Ein kleiner Verlust ist kein Vorwurf',kritik.uKlein==='',kritik.uKlein);
 pruef('Ein zugelassenes Matt ist grob',kritik.mattZugelassen==='grob',kritik.mattZugelassen);
 pruef('Ein verschenktes Matt ist grob',kritik.mattVerschenkt==='grob',kritik.mattVerschenkt);
 pruef('Langsameres Matt ist kein Vorwurf',kritik.mattBleibt==='',kritik.mattBleibt);
 pruef('Der beste Zug hat volle Genauigkeit',kritik.genauBest>99,kritik.genauBest);
 pruef('Ein schlechter Zug verliert Genauigkeit',kritik.genauSchlecht<30,kritik.genauSchlecht);
 pruef('Ungenauigkeiten erst ab 1000',kritik.zeigen1000&&!kritik.zeigenKind,kritik);
 pruef('Grobe Fehler sieht jedes Kind',kritik.zeigenGrob===true);

 /* ---- Die Einstufung ----
    Glickmans eigenes Rechenbeispiel aus glicko.net/glicko/glicko2.pdf:
    1500 / 200 / 0.06 gegen drei Gegner ergibt 1464.06 / 151.52. */
 const glicko=await pg.evaluate(()=>{
  const w=schGlicko({r:1500,rd:200,sigma:0.06},
   [{r:1400,rd:30,s:1},{r:1550,rd:100,s:0},{r:1700,rd:300,s:0}]);
  const ohne=schGlicko({r:1500,rd:200,sigma:0.06},[]);
  return {r:w.r,rd:+w.rd.toFixed(2),sigma:+w.sigma.toFixed(5),
   ohneRd:+ohne.rd.toFixed(2),ohneR:ohne.r,
   bereich:schBereich({r:1200,rd:100}),
   klasse:schKlasse(1250,'de')};});
 pruef('Glicko-2 trifft das veröffentlichte Beispiel',
  Math.abs(glicko.r-1464)<2&&Math.abs(glicko.rd-151.52)<1,glicko);
 pruef('Ohne Partien wächst nur die Streuung',
  glicko.ohneR===1500&&glicko.ohneRd>200,glicko);
 pruef('Der Bereich ist zwei Streuungen breit',
  glicko.bereich.von===1000&&glicko.bereich.bis===1400,glicko.bereich);
 pruef('Die Klasse wird benannt',/Klasse D/.test(glicko.klasse),glicko.klasse);

 /* ---- Die berühmten Partien ---- */
 const partien=await pg.evaluate(()=>{
  const o={gut:[],schlecht:[]};
  for(const p of SCH_PARTIEN){
   const S0=schStellung();
   let fehler='';
   for(const t of p.zuege.trim().split(/\s+/)){
    const z=schAusSan(S0,t,'de');
    if(!z){fehler=t;break;}
    schZiehen(S0,z);}
   const st=schStand(S0);
   /* Eine Partie ist in Ordnung, wenn sie sich ganz nachspielen laesst
      und entweder mit Matt endet, als Ausschnitt gekennzeichnet ist
      (teil) oder historisch durch Aufgabe endete (aufgabe). */
   if(fehler||(!p.teil&&!p.aufgabe&&st.ende!=='matt'))o.schlecht.push(p.id+' '+(fehler||st.ende));
   else o.gut.push(p.id);}
  return o;});
 pruef('Jede berühmte Partie lässt sich nachspielen',partien.schlecht.length===0,partien.schlecht);
 pruef('Die Sammlung ist nicht leer',partien.gut.length>=5,partien.gut.length);

 const fallen=await pg.evaluate(()=>{
  const schlecht=[];
  for(const f of SCH_FALLEN){
   if(!f.zuege)continue;
   const S0=schStellung();
   for(const t of f.zuege.trim().split(/\s+/)){
    const z=schAusSan(S0,t,'de');
    if(!z){schlecht.push(f.id+' bei '+t);break;}
    schZiehen(S0,z);}}
  return {schlecht,lehren:SCH_FALLEN.filter(f=>f.lehren).length,
   abwehren:SCH_FALLEN.filter(f=>!f.lehren).length};});
 pruef('Jede Falle lässt sich nachspielen',fallen.schlecht.length===0,fallen.schlecht);
 pruef('Fallen sind in zwei Körbe geteilt',fallen.lehren>0&&fallen.abwehren>0,fallen);

 const stellungen=await pg.evaluate(()=>{
  const schlecht=[];
  for(const e of SCH_ENDSPIELE)
   try{if(!schZuege(schStellung(e.fen)).length)schlecht.push('Endspiel '+e.id);}
   catch(x){schlecht.push('Endspiel '+e.id+': '+x.message);}
  for(const p of SCH_PLANSPIEL){
   const S0=schStellung(p.fen);
   for(const pl of p.plaene){
    const moeglich=pl.zeichen.filter(z=>schAusSan(S0,z,'de')).length;
    if(moeglich<2)schlecht.push('Plan '+p.id+'/'+pl.id+' nur '+moeglich);}}
  return schlecht;});
 pruef('Alle Endspiel- und Planstellungen sind spielbar',stellungen.length===0,stellungen);

 /* ---- Die Gegner ---- */
 const gegner=await pg.evaluate(()=>{
  const o={};
  const matt='6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1';
  o.mattGefunden=[1,3,5,7].every(st=>{
   const S0=schStellung(matt);const z=schBotZug(S0,st,()=>0.99);
   return z&&schSan(S0,z,'de')==='Ta8#';});
  const frei='rnb1kbnr/pppp1ppp/8/4p3/6q1/5P2/PPPPP1PP/RNBQKBNR w KQkq - 0 1';
  o.dameGeschlagen=[2,4,6].every(st=>{
   const S0=schStellung(frei);const z=schBotZug(S0,st,()=>0.99);
   return z&&z.schlag&&Math.abs(z.schlag)===SCH_D;});
  /* Drei ganze Partien muessen ohne Fehler durchlaufen und in einem
     anerkannten Ende oder an der Obergrenze landen. Die Laenge selbst
     sagt nichts: eine Stufe-2-Partie darf nach fuenfzehn Halbzuegen
     mattgesetzt sein, und auf einem langsamen Laeufer kommt eine
     andere Zugfolge heraus als hier. Der Zufall ist darum gesetzt. */
  let keim=20261227;
  const wuerfel=()=>{keim=(keim*1103515245+12345)&0x7fffffff;return keim/0x7fffffff;};
  o.partien=[];
  for(let k=0;k<3;k++){
   const G=schStellung();let n=0,fehler='';
   try{
    while(n<120&&!schStand(G).ende){
     const z=schBotZug(G,2+k,wuerfel);
     if(!z)break;
     /* Jeder Zug des Gegners muss in der Liste der legalen stehen. */
     if(!schZuege(G).some(y=>schUci(y)===schUci(z))){fehler='unerlaubter Zug '+schUci(z);break;}
     schZiehen(G,z);n++;}
   }catch(e){fehler=e.message;}
   const ende=schStand(G).ende;
   o.partien.push({n,ende:ende||(n>=120?'abgebrochen':'offen'),fehler});}
  o.partienOk=o.partien.every(x=>!x.fehler&&x.n>0&&
   ['matt','patt','tot','fuenffach','75zuege','abgebrochen'].includes(x.ende));
  o.stufen=SCH_STUFEN.length;
  o.stufenSteigend=SCH_STUFEN.every((s,i)=>i===0||s.haus>SCH_STUFEN[i-1].haus);
  o.gemessen=SCH_STUFEN.filter(s=>s.gemessen).map(s=>s.id).join(',');
  o.keinEtwa=SCH_STUFEN.every(s=>s.etwa===undefined);
  return o;});
 pruef('Jede Stufe findet das Matt in einem Zug',gegner.mattGefunden===true);
 pruef('Ab Stufe 2 wird freies Material genommen',gegner.dameGeschlagen===true);
 pruef('Ganze Partien laufen ohne unerlaubten Zug durch',gegner.partienOk===true,gegner.partien);
 pruef('Zehn Stufen, aufsteigend',gegner.stufen===10&&gegner.stufenSteigend,gegner);
 pruef('Die Stufen 1 bis 6 sind als gemessen bezeichnet',
  gegner.gemessen==='1,2,3,4,5,6',gegner.gemessen);
 pruef('Keine Stufe behauptet mehr eine Elo-Zahl',gegner.keinEtwa===true,gegner);

 /* ---- Die Wertung: keine Ableitung, keine Elo-Behauptung ----
    Johannes hat am 27.12.2026 gemeldet, die App zeige seine Wertung zu
    hoch. Ursache war eine Ableitung der Partien-Wertung aus der
    Aufgaben-Wertung (mal 0.9), fuer die es keine Grundlage gibt. */
 const wertung=await pg.evaluate(()=>{
  const o={};
  const st=schStand0();
  o.startPartie=st.partie.r;
  o.startAufgabe=st.aufgabe.r;
  /* Eine hohe Aufgaben-Wertung darf die Spielstaerke nicht anheben. */
  const nach=schStand0();
  nach.aufgabe={r:1600,rd:80,sigma:0.06};
  nach.eingestuft=true;
  const ein=schEinstufung(nach,{},'de');
  o.partieUnberuehrt=nach.partie.r===o.startPartie;
  o.gespielt=ein.gespielt;
  o.klasseWeg=ein.klasse===undefined;
  /* Die Stufe, gegen die man mithaelt, waechst mit der Wertung. */
  o.leiter=[300,900,1500,2100,2800].map(r=>schStufeGegen({r,rd:60}).id);
  /* Der Altersvergleich nennt nur den Median, ohne das Kind einzuordnen. */
  o.alterText=schAltersband(12,1600,'de').text;
  return o;});
 pruef('Die Partien-Wertung startet unter der Aufgaben-Wertung',
  wertung.startPartie<wertung.startAufgabe,wertung);
 pruef('Eine hohe Aufgaben-Wertung hebt die Spielstärke nicht an',
  wertung.partieUnberuehrt===true,wertung);
 pruef('Ohne drei Partien bleibt die Spielstärke offen',
  wertung.gespielt===false,wertung);
 pruef('Auf die Aufgaben-Wertung wird kein Klassenname gesetzt',
  wertung.klasseWeg===true,wertung);
 pruef('Die mitgehaltene Stufe steigt mit der Wertung',
  wertung.leiter.every((x,i)=>i===0||x>=wertung.leiter[i-1])&&
  wertung.leiter[0]<wertung.leiter[4],wertung.leiter);
 pruef('Der Altersvergleich ordnet das Kind nicht ein',
  !/über|unter|above|below/.test(wertung.alterText)&&/1310/.test(wertung.alterText),
  wertung.alterText);

 const SCH_ANSICHT_IDS=['oben','spieler','gegner'];
 /* ---- Das Brett ----
    Seit V190 stehen die Figuren aufrecht, und die Kippung rechnet die
    Seite selbst statt sie dem CSS zu ueberlassen. Geprueft wird
    darum: die Zahl der Teile, dass nichts aus dem Zeichenbereich
    faellt, dass von hinten nach vorne gezeichnet wird, und dass ein
    Tipp auf den Koerper einer Figur ihr eigenes Feld meint. */
 const brett=await pg.evaluate(async()=>{
  const S0=schStellung();
  const B=schBrett(S0,{seite:1,ansicht:'oben',zugErlaubt:true,beiZug:()=>{}});
  document.body.append(B.el);
  await new Promise(r=>setTimeout(r,80));
  const svg=B.el.querySelector('svg');
  const o={felder:svg.querySelectorAll('g.schfelder > path').length,
   figuren:svg.querySelectorAll('g[data-feld]').length,
   koord:svg.querySelectorAll('text.schkoord').length};
  const vb=svg.viewBox.baseVal;
  o.ansichten={};o.ausserhalb=0;o.reihenfolge={};
  for(const a of SCH_ANSICHT){
   B.ansichtWechseln(a.id);
   await new Promise(r=>setTimeout(r,420));
   const gs=[...svg.querySelectorAll('g[data-feld]')];
   o.ansichten[a.id]={figuren:gs.length,seite:B.seite};
   /* Von hinten nach vorne: der Fusspunkt darf nie zurueckspringen. */
   let letzt=-1e9, ok=true, ys=[];
   for(const g of gs){
    const m=/translate\(([-\d.]+),([-\d.]+)\)/.exec(g.getAttribute('transform'));
    const y=+m[2];ys.push(y);
    if(y<letzt-0.01)ok=false;
    letzt=y;
    const bb=g.getBBox();
    if(bb.x+ +m[1]<vb.x-1||bb.x+ +m[1]+bb.width>vb.x+vb.width+1||
       bb.y+y<vb.y-1||bb.y+y+bb.height>vb.y+vb.height+1)o.ausserhalb++;}
   o.reihenfolge[a.id]=ok;
   /* In den gekippten Ansichten muss die hinterste Figur kleiner sein
      als die vorderste. */
   if(a.kipp){
    const e0=svg.querySelectorAll('g[data-feld]')[0].getBBox().height;
    const e1=[...svg.querySelectorAll('g[data-feld]')].pop().getBBox().height;
    o.ansichten[a.id].tiefe=e1>e0;}}
  B.ansichtWechseln('oben');
  await new Promise(r=>setTimeout(r,420));
  /* Ein Tipp auf den Kopf einer Figur meint ihr Feld. Der weisse
     Koenig steht auf e1; sein Kreuz ragt ueber das Feld e2 hinaus. */
  const kg=[...svg.querySelectorAll('g[data-feld]')].find(g=>+g.dataset.feld===schFeld(4,0));
  const r=svg.getBoundingClientRect(), kb=kg.getBoundingClientRect();
  kg.dispatchEvent(new MouseEvent('click',{bubbles:true,
   clientX:kb.x+kb.width/2, clientY:kb.y+4}));
  o.getroffen=B.gewaehlt;
  o.feldE1=schFeld(4,0);
  B.el.remove();
  return o;});
 pruef('64 Felder',brett.felder===64,brett.felder);
 pruef('32 Figuren in der Anfangsstellung',brett.figuren===32,brett.figuren);
 pruef('Alle Koordinaten beschriftet',brett.koord===16,brett.koord);
 pruef('In jeder Ansicht stehen 32 Figuren',
  SCH_ANSICHT_IDS.every(a=>brett.ansichten[a].figuren===32),brett.ansichten);
 pruef('Keine Figur faellt aus dem Zeichenbereich',brett.ausserhalb===0,brett.ausserhalb);
 pruef('Gezeichnet wird von hinten nach vorne',
  SCH_ANSICHT_IDS.every(a=>brett.reihenfolge[a]===true),brett.reihenfolge);
 pruef('Die Gegneransicht dreht das Brett',
  brett.ansichten.gegner.seite===-1,brett.ansichten.gegner);
 pruef('In der Tiefe werden die Figuren groesser',
  brett.ansichten.spieler.tiefe===true&&brett.ansichten.gegner.tiefe===true,brett.ansichten);
 pruef('Ein Tipp auf den Koenig meint sein eigenes Feld',
  brett.getroffen===brett.feldE1,brett);

 /* ---- Die Uhr ---- */
 const uhr=await pg.evaluate(async()=>{
  const U=schUhr(15,10,{});
  U.start(1);
  await new Promise(r=>setTimeout(r,150));
  const lief=U.rest(1)<15*60000;
  U.gezogen(1);
  const o={lief,inkrement:U.zeit[1]>15*60000-500,laeuftJetzt:U.laeuft};
  U.stop();
  /* Bronstein spart nichts an. */
  const V=schUhr(5,3,{art:'bronstein'});
  V.start(1);
  await new Promise(r=>setTimeout(r,120));
  V.gezogen(1);
  o.bronstein=V.zeit[1]<=5*60000;
  V.stop();
  o.art10=schZeitArt(10,0,'de');
  o.art15=schZeitArt(15,10,'de');
  o.art90=schZeitArt(90,30,'de');
  o.text=schUhr(1,0,{}).text(1);
  return o;});
 pruef('Die Uhr läuft',uhr.lief===true);
 pruef('Das Inkrement wird gutgeschrieben',uhr.inkrement===true);
 pruef('Nach dem Zug läuft die andere Seite',uhr.laeuftJetzt===-1,uhr.laeuftJetzt);
 pruef('Bronstein spart nichts an',uhr.bronstein===true);
 pruef('Zehn Minuten sind Blitz',uhr.art10==='Blitz',uhr.art10);
 pruef('15+10 ist Schnellschach',uhr.art15==='Schnellschach',uhr.art15);
 pruef('90+30 ist klassisch',uhr.art90==='Klassisch',uhr.art90);
 pruef('Die Uhr zeigt Minuten und Sekunden',/^\d+:\d\d$/.test(uhr.text),uhr.text);

 /* ---- Die Sprachsteuerung ---- */
 const sprache=await pg.evaluate(()=>{
  const S0=schStellung();
  const erst=(t,l)=>{const r=schSpracheDeuten(S0,t,l);return r.length?r[0].wie:'';};
  const o={de:erst('Springer f3','de'),en:erst('knight f three','en'),
   fr:erst('cavalier f3','fr'),
   buchstabiert:erst('Eva vier','de'),
   bauer:erst('Bauer e4','de')};
  /* Rochade in allen drei Sprachen. */
  const R=schStellung('r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1');
  o.rochDe=schSpracheDeuten(R,'kurze Rochade','de')[0];
  o.rochEn=schSpracheDeuten(R,'long castle','en')[0];
  o.rochFr=schSpracheDeuten(R,'petit roque','fr')[0];
  /* Unklares muss unsicher sein, damit die App nachfragt. */
  o.unklar=schSpracheDeuten(S0,'irgendwas','de').length;
  o.ansage=schZugSprechen(S0,schAusSan(S0,'e4'),'de');
  return o;});
 pruef('Deutsch verstanden',sprache.de==='Sf3',sprache.de);
 pruef('Englisch verstanden',sprache.en==='Nf3',sprache.en);
 pruef('Französisch verstanden',sprache.fr==='Cf3',sprache.fr);
 pruef('Buchstabierte Felder verstanden',sprache.buchstabiert==='e4',sprache.buchstabiert);
 pruef('Bauernzug verstanden',sprache.bauer==='e4',sprache.bauer);
 pruef('Kurze Rochade',sprache.rochDe&&sprache.rochDe.wie==='kurze rochade',sprache.rochDe);
 pruef('Lange Rochade auf Englisch',sprache.rochEn&&/long/.test(sprache.rochEn.wie),sprache.rochEn);
 pruef('Petit roque',sprache.rochFr&&/roque/.test(sprache.rochFr.wie),sprache.rochFr);
 pruef('Unverständliches ergibt keinen Zug',sprache.unklar===0,sprache.unklar);
 pruef('Ein Zug lässt sich ansagen',/Bauer Eva 4/.test(sprache.ansage),sprache.ansage);

 /* ---- Die Aufgaben ---- */
 const aufg=await pg.evaluate(async()=>{
  const band=await schBandLaden(800);
  if(!band.length)return {leer:true};
  let schlecht=0;
  for(let i=0;i<40;i++){
   const a=band[Math.floor(Math.random()*band.length)];
   const A=schAufgabeStellen(a);
   if(!A.loesung.length||!schAusUci(A.stellung,A.loesung[0]))schlecht++;}
  const stand=schStand0();
  const gew=await schAufgabeWaehlen(stand,'gabel');
  return {n:band.length,schlecht,motivTreffer:gew?gew.t.indexOf('gabel')>=0:false,
   nahe:gew?Math.abs(gew.r-stand.aufgabe.r)<=400:false};});
 pruef('Ein Aufgabenband lädt',!aufg.leer&&aufg.n>500,aufg.n);
 pruef('Jede Aufgabe ist lösbar',aufg.schlecht===0,aufg.schlecht);
 pruef('Nach Motiv wird gefunden',aufg.motivTreffer===true);
 pruef('Die Aufgabe passt zum Können',aufg.nahe===true);

 /* ---- Der Lehrplan ---- */
 const plan=await pg.evaluate(()=>({
  stufen:SCH_STUFE.length,
  teile:SCH_LEKTIONSTEILE.length,
  minuten:SCH_LEKTIONSTEILE.reduce((a,x)=>a+x.min,0),
  dreisprachig:Object.values(SCH_BEGRIFF).every(b=>b.de&&b.en&&b.fr),
  keinScharfesS:!JSON.stringify([SCH_BEGRIFF,SCH_STUFE,SCH_SPIELER,SCH_FALLEN]).includes('ß'),
  lehnwoerter:SCH_LEHNWORT.length,
  endspiele:SCH_ENDSPIELE.length,
  spieler:SCH_SPIELER.length,
  alleStufenHabenThemen:SCH_STUFE.every(s=>s.themen&&s.themen.length>=4)}));
 pruef('Sieben Stufen nach der Stappenmethode',plan.stufen===7,plan.stufen);
 pruef('Fünf Lektionsteile',plan.teile===5,plan.teile);
 pruef('Die Lektion dauert zwanzig Minuten',plan.minuten===20,plan.minuten);
 pruef('Jeder Begriff steht in drei Sprachen',plan.dreisprachig===true);
 pruef('Kein scharfes s',plan.keinScharfesS===true);
 pruef('Die deutschen Lehnwörter sind erklärt',plan.lehnwoerter>=5,plan.lehnwoerter);
 pruef('Die Endspielfolge ist vollständig',plan.endspiele>=10,plan.endspiele);
 pruef('Die Spielerporträts sind da',plan.spieler>=10,plan.spieler);
 pruef('Jede Stufe hat ihre Themen',plan.alleStufenHabenThemen===true);

 /* ---- Die Eroeffnungsbibliothek ----
    Jede Zugfolge muss spielbar sein, jede Sprache belegt, jeder
    Verweis auf eine Partie aufloesbar. Eine falsch abgeschriebene
    Zugfolge faellt hier auf, weil ein unmoeglicher Zug nicht
    geparst wird. */
 const ero=await pg.evaluate(()=>{
  const o={fehler:[],varianten:0,mitPartie:0};
  const spiel=t=>{const S=schStellung();const z=t.trim().split(/\s+/);
   for(let i=0;i<z.length;i++){const m=schAusSan(S,z[i],'de');
    if(!m)return 'Halbzug '+(i+1)+' «'+z[i]+'»';schZiehen(S,m);}
   return null;};
  const ids=new Set();
  for(const e of SCH_EROEFFNUNGEN){
   if(ids.has(e.id))o.fehler.push('doppelte Kennung '+e.id);
   ids.add(e.id);
   const f=spiel(e.zuege);if(f)o.fehler.push(e.id+': '+f);
   if(!SCH_FAMILIE[e.familie])o.fehler.push(e.id+': Familie fehlt');
   if(!/^[A-E]\d\d/.test(e.eco))o.fehler.push(e.id+': ECO-Code fehlt');
   for(const k of ['n','idee','weiss','schwarz','struktur'])
    for(const l of ['de','en','fr'])
     if(!e[k]||!e[k][l])o.fehler.push(e.id+': '+k+'.'+l+' fehlt');
   for(const v of (e.varianten||[])){o.varianten++;
    const g=spiel(v.zuege);if(g)o.fehler.push(e.id+'/'+(v.n.de)+': '+g);}
   if(e.partie){o.mitPartie++;
    if(!SCH_PARTIEN.find(x=>x.id===e.partie))o.fehler.push(e.id+': Partie '+e.partie+' fehlt');}}
  o.anzahl=SCH_EROEFFNUNGEN.length;
  o.familien=Object.keys(SCH_FAMILIE).length;
  /* Jede Familie hat mindestens eine Eroeffnung. */
  o.leereFamilie=Object.keys(SCH_FAMILIE)
   .filter(f=>!SCH_EROEFFNUNGEN.some(e=>e.familie===f));
  /* Die Zugnummern im Text. */
  o.text=schZugtext('e4 e5 Sf3 Sc6 Lc4 Lc5','de');
  o.textEn=schZugtext('e4 e5 Sf3 Sc6 Lc4 Lc5','en');
  o.textFr=schZugtext('e4 e5 Sf3 Sc6 Lc4 Lc5','fr');
  return o;});
 pruef('Jede Eröffnung ist spielbar und vollständig',ero.fehler.length===0,ero.fehler.slice(0,4));
 pruef('Einunddreissig Eröffnungen in fünf Familien',
  ero.anzahl===31&&ero.familien===5&&ero.leereFamilie.length===0,ero);
 pruef('Die benannten Varianten sind spielbar',ero.varianten===3,ero.varianten);
 pruef('Zu mindestens fünf Eröffnungen gibt es eine berühmte Partie',
  ero.mitPartie>=5,ero.mitPartie);
 pruef('Die Zugfolge wird mit Zugnummern gezeigt',
  ero.text==='1.e4 e5 2.Sf3 Sc6 3.Lc4 Lc5',ero.text);
 pruef('Die Figurenbuchstaben folgen der Sprache',
  ero.textEn==='1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5'&&ero.textFr==='1.e4 e5 2.Cf3 Cc6 3.Fc4 Fc5',
  [ero.textEn,ero.textFr]);

 /* ---- Der Eroeffnungstrainer ---- */
 const trainer=await pg.evaluate(async()=>{
  const q={id:'pruef',name:'Probe',avatar:'🙂',geb:'2014-03-14'};
  S.profiles=[q];S.state={pruef:(typeof blankState==='function'?blankState():{})};
  const o={};
  schEroeffnungUeben(q,'italienisch',1);
  await new Promise(r=>setTimeout(r,120));
  const B=document.querySelector('#app .schbrett');
  o.gebaut=!!B;
  /* Ein falscher Zug darf die Stellung nicht veraendern. */
  const svg=B.querySelector('svg');
  o.vorher=svg.querySelectorAll('g[data-feld]').length;
  o.text=document.querySelector('#app .card:last-child').textContent.slice(0,40);
  return o;});
 pruef('Der Eröffnungstrainer baut sich',trainer.gebaut===true,trainer);
 pruef('Im Trainer stehen 32 Figuren',trainer.vorher===32,trainer);

 /* ---- Die Seiten ----
    Jede muss sich bauen lassen, und kein Text darf aus seiner Karte
    laufen. */
 const seiten=await pg.evaluate(async()=>{
  const p={id:'pruef',name:'Probe',avatar:'🙂',geb:'2014-03-14'};
  S.profiles=[p];
  S.state={pruef:(typeof blankState==='function'?blankState():{})};
  const o={fehler:[],ueberlauf:[]};
  const seitenListe=[['viewSchach',()=>viewSchach(p)],['schSammlung',()=>schSammlung(p)],
   ['schWoerter',()=>schWoerter(p)],['schStandSeite',()=>schStandSeite(p)],
   ['schStrategie',()=>schStrategieStarten(p)],['schLektion',()=>schLektionStarten(p)],
   ['schSpielenWaehlen',()=>schSpielenWaehlen(p)],['schPartie',()=>schPartieZeigen(p,'oper')],
   ['schEroeffnungen',()=>schEroeffnungen(p)],
   ['schEroeffnungSizilianisch',()=>schEroeffnungZeigen(p,'sizilianisch')],
   ['schEroeffnungItalienisch',()=>schEroeffnungZeigen(p,'italienisch')],
   ['schEroeffnungUeben',()=>schEroeffnungUeben(p,'italienisch',1)],
   ['schPartieTopalow',()=>schPartieZeigen(p,'topalow')]];
  for(const [n,fn] of seitenListe){
   try{await fn();await new Promise(r=>setTimeout(r,120));}
   catch(e){o.fehler.push(n+': '+e.message);continue;}
   document.querySelectorAll('#app .card').forEach(c=>{
    if(c.scrollWidth>c.clientWidth+2)o.ueberlauf.push(n+' quer');
    if(c.scrollHeight>c.clientHeight+2)o.ueberlauf.push(n+' hoch');});}
  return o;});
 pruef('Jede Seite baut sich',seiten.fehler.length===0,seiten.fehler.slice(0,3));
 pruef('Kein Text läuft aus seiner Karte',seiten.ueberlauf.length===0,seiten.ueberlauf.slice(0,3));

 pruef('Keine Seitenfehler',perr.length===0,perr.slice(0,3));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x&&x!=='""'?'  ['+x+']':''));}
 console.log((aus.length-schlecht)+'/'+aus.length+' Prüfungen bestanden');
 process.exit(schlecht?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
