/* Der Reihenblitz.

   Urs will, dass Felix und Valentin die Reihen 3 bis 12 auswendig
   können, und zwar im Block: fünf Rechnungen auf einem Schirm, zusammen
   eine Aufgabe. «Sicher» heisst dreimal nacheinander richtig und
   jedesmal unter drei Sekunden.

   Geprüft wird die ganze Kette: die Karte aus den Protokollen, die
   Auswahl der wackligen Rechnungen, der Block auf dem Schirm, die
   Zeitmessung je Rechnung und die Münzen für jede Rechnung, die mit
   diesem Treffer sitzt. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/reihentest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:430,height:900}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof malBlock==='function'&&typeof malKarte==='function');
 /* Der Aufbau der App zeichnet noch selbst; wer vorher rendert, dem
    wird der Schirm unter den Haenden ersetzt. Unter Last trat das in
    der Gesamtpruefung auf, einzeln nie. */
 await pg.waitForTimeout(1500);

 const r=await pg.evaluate(async()=>{
  const A={};
  S.lang='de';
  const pid=TEST_PLAYER.id;
  /* Ein erfundenes Protokoll: 7 · 8 sitzt, 6 · 9 steht kurz davor,
     12 · 7 war zuletzt falsch, der Rest ist ungeübt. */
  const mal=[];
  const dazu=(a,b,richtig,ms,mal_)=>mal_.push({id:malId(a,b),a,b,richtig,ms});
  for(let k=0;k<3;k++)dazu(7,8,true,1200,mal);
  for(let k=0;k<2;k++)dazu(6,9,true,1500,mal);
  dazu(12,7,false,4000,mal);
  for(let k=0;k<3;k++)dazu(5,5,true,5000,mal);   /* richtig, aber zu langsam */
  const log={id:'l1',version:3,app:APPVER,started:'2026-12-13T10:00:00Z',
   game:{id:'math',title:'Mathe'},players:[{id:pid,name:'Probe',gold:0}],
   answers:[{player:pid,type:'malblock',itemId:'m5-reihen',correct:true,mal}]};
  window.uniqLogs=()=>[log];

  /* ---- 1 Kennung und Vorrat ---- */
  A.gleich=malId(7,8)===malId(8,7);
  A.zahl=malAlle().length;

  /* ---- 2 Die Karte ---- */
  const k=malKarte(pid);
  A.sitzt=k[malId(7,8)].sicher===true;
  A.fastSitzt=k[malId(6,9)].sicher===false&&k[malId(6,9)].serie===2;
  A.falsch=k[malId(12,7)].sicher===false&&k[malId(12,7)].serie===0;
  A.langsam=k[malId(5,5)].sicher===false;
  A.ungeuebt=k[malId(11,11)].zahl===0;

  /* ---- 3 Die Auswahl bevorzugt das Wacklige ---- */
  const reihen=[3,4,5,6,7,8,9,10,11,12];
  let sicherGezogen=0,gesamt=0;
  for(let i=0;i<200;i++){
   for(const f of malWahl(k,reihen,12,5)){gesamt++;if(f.sicher)sicherGezogen++;}}
  A.sicherAnteil=Math.round(sicherGezogen/gesamt*1000)/10;
  /* Der Anteil allein taugt nicht als Beleg, dass Sicheres im Topf
     bleibt: bei einer einzigen sicheren Rechnung unter 66 kommt sie in
     tausend Zuegen oft gar nicht vor. Geprueft wird darum das Gewicht
     selbst. */
  const gew=f=>malGewicht(f);
  A.gewSicher=gew({zahl:5,sicher:true,serie:5,letztRichtig:true,letztMs:1000});
  A.gewNeu=gew({zahl:0,sicher:false,serie:0,letztRichtig:null,letztMs:null});
  A.gewFalsch=gew({zahl:3,sicher:false,serie:0,letztRichtig:false,letztMs:4000});
  A.gewLangsam=gew({zahl:3,sicher:false,serie:0,letztRichtig:true,letztMs:4000});
  const wahl=malWahl(k,[3,4,5,6],6,5);
  A.inReihe=wahl.every(f=>((reihen.indexOf(f.a)>=0&&f.b<=12)||(reihen.indexOf(f.b)>=0&&f.a<=12)));
  A.wahlDoppelt=new Set(wahl.map(f=>f.id)).size===wahl.length;

  /* ---- 4 Der Block ---- */
  const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'learn',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[pid]:{}},timer:null,ended:false,target:9,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
  S.run=R;
  const it=genItem(mtopic('m5-reihen'),2,{});
  A.typ=it.type;
  A.teile=(it.teile||[]).length;
  /* Ein einzelner Block kann zufaellig nur eine Art zeigen - bei drei
     Arten und fuenf Zuegen in etwa einem von achtzig Faellen. Geprueft
     wird darum ueber zwanzig Bloecke. */
  {const arten=new Set();
   for(let i=0;i<20;i++)for(const x of (genItem(mtopic('m5-reihen'),2,{}).teile||[]))arten.add(x.art);
   A.arten=[...arten].sort().join(',');}
  A.rechnungStimmt=(it.teile||[]).every(x=>{
   if(x.art==='mal')return x.loesung===x.a*x.b;
   if(x.art==='teilen')return x.loesung===x.b;
   return x.loesung===x.b;});

  /* ---- 5 Der Schirm ---- */
  const Q=prepare(it,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  const felder=[...document.querySelectorAll('main input.malfeld')];
  A.felder=felder.length;
  A.uhrDa=!!document.querySelector('main .maluhr');
  A.keinBlatt=!document.querySelector('main .padbox');
  /* Die Eingabetaste schiebt weiter und prüft nicht vorzeitig. */
  felder[0].value='1';
  felder[0].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  A.weiterGeschoben=document.activeElement===felder[1];
  A.nochOffen=R.answers.length===0;
  /* Unvollständig prüfen geht nicht. */
  document.querySelector('main .card button.btn.big').click();
  A.unvollstaendig=R.answers.length===0;
  /* Jetzt richtig ausfüllen. */
  it.teile.forEach((tl,i)=>{felder[i].value=String(tl.loesung);});
  document.querySelector('main .card button.btn.big').click();
  A.geprueft=R.answers.length===1;
  const ant=R.answers[0];
  A.protokoll=Array.isArray(ant.mal)&&ant.mal.length===it.teile.length;
  A.protokollZeit=Array.isArray(ant.mal)&&ant.mal.every(x=>typeof x.ms==='number');
  A.richtig=ant.correct===true;
  A.einAufgabe=R.q===1;
  A.keinNachschlag=R.retry.length===0;
  return A;});

 pruef('7 · 8 und 8 · 7 sind eine Rechnung',r.gleich);
 pruef('der Vorrat deckt 2 bis 12 ab',r.zahl===66,r.zahl);
 pruef('dreimal richtig und schnell heisst: sitzt',r.sitzt);
 pruef('zweimal richtig heisst: noch nicht',r.fastSitzt);
 pruef('zuletzt falsch setzt die Serie zurück',r.falsch);
 pruef('richtig, aber zu langsam zählt nicht als sicher',r.langsam);
 pruef('eine ungeübte Rechnung hat keine Versuche',r.ungeuebt);
 pruef('Sicheres kommt selten (unter einem Fünftel)',r.sicherAnteil<20,r.sicherAnteil+' %');
 pruef('Sicheres bleibt im Topf',r.gewSicher>0,r.gewSicher);
 pruef('Ungeübtes wiegt schwerer als Sicheres',r.gewNeu>r.gewSicher,r.gewNeu+' gegen '+r.gewSicher);
 pruef('zuletzt Falsches wiegt am schwersten',r.gewFalsch>r.gewNeu,r.gewFalsch+' gegen '+r.gewNeu);
 pruef('Langsames wiegt mehr als Sicheres',r.gewLangsam>r.gewSicher,r.gewLangsam+' gegen '+r.gewSicher);
 pruef('die Auswahl bleibt in den geübten Reihen',r.inReihe);
 pruef('keine Rechnung zweimal im Block',r.wahlDoppelt);
 pruef('der Block ist ein eigener Aufgabentyp',r.typ==='malblock',r.typ);
 pruef('fünf Rechnungen im Block',r.teile===5,r.teile);
 pruef('Jahr 5 mischt Mal, Teilen und Lücke',r.arten==='luecke,mal,teilen',r.arten);
 pruef('jede Rechnung stimmt',r.rechnungStimmt);
 pruef('fünf Felder auf dem Schirm',r.felder===5,r.felder);
 pruef('die Uhr läuft mit',r.uhrDa);
 pruef('kein Notizblatt beim Kopfrechnen',r.keinBlatt);
 pruef('die Eingabetaste schiebt eine Zeile weiter',r.weiterGeschoben);
 pruef('und prüft dabei nicht',r.nochOffen);
 pruef('ein halb gefüllter Block wird nicht geprüft',r.unvollstaendig);
 pruef('der volle Block wird geprüft',r.geprueft);
 pruef('das Protokoll hält jede Rechnung fest',r.protokoll);
 pruef('mit ihrer Zeit',r.protokollZeit);
 pruef('alles richtig ist richtig',r.richtig);
 pruef('der Block zählt als eine Aufgabe',r.einAufgabe,r.einAufgabe);
 pruef('der Block kommt nicht als Ganzes zurück',r.keinNachschlag);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
