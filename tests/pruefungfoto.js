/* Die fotografierte Pruefung. Geprueft wird vor allem, was die App NICHT
   tut: ein Praedikat in eine Note umrechnen, einen Wert raten, der nicht
   auf dem Blatt steht, oder einen Eintrag ohne Note in den Schnitt
   nehmen. Dazu das Nachrechnen, bei dem eine Summe sicher ist und eine
   Bewertung nicht. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof pruefungAusText==='function'&&typeof pruefRechnung==='function');

 /* ---------- Das Lesen des Blattes ---------- */
 const lesen=await pg.evaluate(()=>{
  const j=o=>JSON.stringify(o);
  return {
   /* Eine vollstaendige Pruefung. */
   voll:pruefungAusText(j({fach:'Mathematik',datum:'2026-12-08',thema:'Bruchrechnen',
    note:4.5,punkte:23,maximum:30,praedikat:'Erwartungen erfüllt',
    bereiche:[{name:'Kopfrechnen',punkte:8,maximum:10},{name:'Textaufgaben',punkte:4,maximum:12}]})),
   /* Nur ein Praedikat, keine Note: die Note bleibt leer. */
   nurPraed:pruefungAusText(j({fach:'Deutsch',praedikat:'Lernziele übertroffen',bereiche:[]})),
   /* Eine Note ausserhalb von 1 bis 6 ist keine Note. */
   falscheNote:pruefungAusText(j({fach:'Deutsch',note:12,bereiche:[]})),
   /* Punkte ohne Maximum lassen sich nicht einordnen. */
   ohneMax:pruefungAusText(j({fach:'Deutsch',punkte:18,bereiche:[]})),
   /* Mehr Punkte als moeglich bleibt stehen: das ist selbst ein Befund. */
   zuviel:pruefungAusText(j({fach:'Mathematik',punkte:31,maximum:30,
    bereiche:[{name:'Teil A',punkte:14,maximum:12}]})),
   /* Ein Codeblock um die Antwort stoert nicht. */
   zaun:pruefungAusText('```json\n'+j({fach:'Englisch',note:5,bereiche:[]})+'\n```'),
   /* Ein leeres Blatt ergibt nichts. */
   leer:pruefungAusText(j({fach:'',bereiche:[]})),
   kaputt:pruefungAusText('kein json'),
   /* Die Zweifel kommen mit, aber nur mit Begruendung. */
   zweifel:pruefungAusText(j({fach:'Deutsch',note:4,bereiche:[],
    zweifel:[{aufgabe:'3b',geschrieben:'der Hund',grund:'Die Antwort ist richtig, zählt aber nicht.'},
     {aufgabe:'4',geschrieben:'x',grund:''}]})),
   /* Ein Datum nur im richtigen Format. */
   datumFalsch:pruefungAusText(j({fach:'Deutsch',datum:'8.12.2026',note:4,bereiche:[]})),
  };});
 pruef('Fach gelesen',lesen.voll&&lesen.voll.fach==='Mathematik',lesen.voll&&lesen.voll.fach);
 pruef('Note gelesen',lesen.voll&&lesen.voll.note===4.5,lesen.voll&&lesen.voll.note);
 pruef('Punkte gelesen',lesen.voll&&lesen.voll.punkte===23&&lesen.voll.maximum===30);
 pruef('Praedikat wortwoertlich',lesen.voll&&lesen.voll.praedikat==='Erwartungen erfüllt');
 pruef('Bereiche gelesen',lesen.voll&&lesen.voll.bereiche.length===2);
 pruef('Thema gelesen',lesen.voll&&lesen.voll.thema==='Bruchrechnen');
 pruef('Praedikat ohne Note: Note bleibt leer',
  lesen.nurPraed&&lesen.nurPraed.note===null&&lesen.nurPraed.praedikat==='Lernziele übertroffen',
  lesen.nurPraed&&lesen.nurPraed.note);
 pruef('Note ausserhalb 1 bis 6 wird verworfen',
  lesen.falscheNote&&lesen.falscheNote.note===null,lesen.falscheNote&&lesen.falscheNote.note);
 pruef('Punkte ohne Maximum werden verworfen',
  lesen.ohneMax&&lesen.ohneMax.punkte===null,lesen.ohneMax&&lesen.ohneMax.punkte);
 pruef('Mehr Punkte als moeglich bleibt stehen',
  lesen.zuviel&&lesen.zuviel.bereiche[0].punkte===14,lesen.zuviel&&lesen.zuviel.bereiche[0].punkte);
 pruef('Codeblock stoert nicht',lesen.zaun&&lesen.zaun.note===5);
 pruef('Leeres Blatt ergibt nichts',lesen.leer===null);
 pruef('Kaputte Antwort ergibt nichts',lesen.kaputt===null);
 pruef('Zweifel nur mit Begruendung',
  lesen.zweifel&&lesen.zweifel.zweifel.length===1,lesen.zweifel&&lesen.zweifel.zweifel.length);
 pruef('Datum nur im Format yyyy-mm-dd',
  lesen.datumFalsch&&lesen.datumFalsch.datum==='',lesen.datumFalsch&&lesen.datumFalsch.datum);

 /* ---------- Die zweite Skala: die Erwartungsstufen ----------
    Eine Leistung wird in der Skala festgehalten, in der sie auf dem
    Blatt steht. Umgerechnet wird nie: die im Netz verbreitete Tabelle
    setzt «erfuellt» auf 4.5 bis 5, die kantonalen Reglemente fuehren
    «Lernziele erreicht» dagegen bei 4. */
 const skala=await pg.evaluate(()=>{
  const f=stufeAusText;
  return {
   ueber:f('Erwartungen übertroffen'),
   ueber2:f('Lernziele bei weitem übertroffen'),
   ueber3:f('Die Anforderungen werden in besonderem Masse erfüllt'),
   erf:f('Erwartungen erfüllt'),
   erf2:f('Lernziele erreicht'),
   erf3:f('erfüllt die Grundansprüche'),
   teil:f('Lernziele teilweise erreicht'),
   teil2:f('erfüllt die Anforderungen teilweise'),
   nicht:f('Lernziele nicht erreicht'),
   nicht2:f('Erwartungen nicht erfüllt'),
   /* Ein Wortlaut ohne Lernziel- oder Erwartungsbezug ergibt nichts. */
   fremd:f('Sehr schön gemacht'),
   leer:f(''),
   note:f('Note 4.5'),
   /* Die Stufen tragen eine Rangfolge. */
   raenge:ERWARTUNG.map(e=>e.id+':'+e.rang).join(','),
   anzahl:ERWARTUNG.length};});
 pruef('Übertroffen wird erkannt',skala.ueber==='uebertroffen',skala.ueber);
 pruef('«bei weitem übertroffen» ist dieselbe Stufe',skala.ueber2==='uebertroffen',skala.ueber2);
 pruef('«in besonderem Masse» ist dieselbe Stufe',skala.ueber3==='uebertroffen',skala.ueber3);
 pruef('Erfüllt wird erkannt',skala.erf==='erfuellt',skala.erf);
 pruef('«Lernziele erreicht» ist dieselbe Stufe',skala.erf2==='erfuellt',skala.erf2);
 pruef('«Grundansprüche erfüllt» ist dieselbe Stufe',skala.erf3==='erfuellt',skala.erf3);
 pruef('Teilweise wird erkannt',skala.teil==='teilweise',skala.teil);
 pruef('«teilweise» schlaegt «erfüllt»',skala.teil2==='teilweise',skala.teil2);
 pruef('Nicht erfüllt wird erkannt',skala.nicht==='nicht',skala.nicht);
 pruef('«nicht» schlaegt «erfüllt»',skala.nicht2==='nicht',skala.nicht2);
 pruef('Fremder Wortlaut ergibt keine Stufe',skala.fremd==='',skala.fremd);
 pruef('Leerer Wortlaut ergibt keine Stufe',skala.leer==='');
 pruef('Eine Note ergibt keine Stufe',skala.note==='',skala.note);
 pruef('Vier Stufen mit Rangfolge',skala.anzahl===4
  &&skala.raenge==='uebertroffen:4,erfuellt:3,teilweise:2,nicht:1',skala.raenge);

 const getrennt=await pg.evaluate(()=>{
  /* Ein Eintrag mit Stufe und ohne Note geht nicht in den Schnitt, und
     die Stufen ergeben keinen Mittelwert. */
  const l=[{note:5,gewicht:1},{note:null,stufe:'erfuellt',gewicht:1},
   {note:null,stufe:'teilweise',gewicht:1},{note:4,stufe:'erfuellt',gewicht:1}];
  const z=stufenZaehlen(l);
  const gelesen=pruefungAusText(JSON.stringify({fach:'Deutsch',
   praedikat:'Erwartungen übertroffen',bereiche:[]}));
  const ohne=pruefungAusText(JSON.stringify({fach:'Deutsch',note:4,
   praedikat:'gut gemacht',bereiche:[]}));
  return {schnitt:notenSchnitt(l),mitNote:notenMitNote(l).length,
   mitStufe:notenMitStufe(l).length,stufen:z.n,
   je:z.liste.map(x=>x.id+':'+x.n).join(','),
   /* Eine Note erzeugt keine Stufe und eine Stufe keine Note. */
   gelesenStufe:gelesen&&gelesen.stufe,gelesenNote:gelesen&&gelesen.note,
   ohneStufe:ohne&&ohne.stufe,ohneNote:ohne&&ohne.note};});
 pruef('Der Schnitt zaehlt nur die Noten',getrennt.schnitt===4.5,getrennt.schnitt);
 pruef('Beide Masse werden getrennt gezaehlt',
  getrennt.mitNote===2&&getrennt.mitStufe===3,getrennt.mitNote+'/'+getrennt.mitStufe);
 pruef('Die Stufen werden gezaehlt, nicht gemittelt',
  getrennt.je==='erfuellt:2,teilweise:1',getrennt.je);
 pruef('Eine gelesene Stufe erzeugt keine Note',
  getrennt.gelesenStufe==='uebertroffen'&&getrennt.gelesenNote===null,
  getrennt.gelesenStufe+'/'+getrennt.gelesenNote);
 pruef('Eine gelesene Note erzeugt keine Stufe',
  getrennt.ohneNote===4&&getrennt.ohneStufe==='',
  getrennt.ohneNote+'/'+getrennt.ohneStufe);

 /* ---------- Das Nachrechnen ---------- */
 const rechnen=await pg.evaluate(()=>{
  const r=(o)=>pruefRechnung(o).map(x=>x.art).sort();
  return {
   stimmt:r({punkte:12,maximum:22,bereiche:[{name:'A',punkte:8,maximum:10},{name:'B',punkte:4,maximum:12}]}),
   maxFalsch:r({punkte:12,maximum:25,bereiche:[{name:'A',punkte:8,maximum:10},{name:'B',punkte:4,maximum:12}]}),
   punkteFalsch:r({punkte:11,maximum:22,bereiche:[{name:'A',punkte:8,maximum:10},{name:'B',punkte:4,maximum:12}]}),
   ueber:r({punkte:14,maximum:22,bereiche:[{name:'A',punkte:14,maximum:10},{name:'B',punkte:0,maximum:12}]}),
   /* Ein einzelner Bereich reicht fuer keine Summenaussage. */
   einer:r({punkte:8,maximum:20,bereiche:[{name:'A',punkte:8,maximum:10}]}),
   /* Fehlt bei einem Bereich die Punktzahl, wird die Summe nicht gebildet. */
   luecke:r({punkte:11,maximum:22,bereiche:[{name:'A',punkte:8,maximum:10},{name:'B',punkte:null,maximum:12}]}),
   /* Halbe Punkte gehen auf. */
   halbe:r({punkte:10.5,maximum:22,bereiche:[{name:'A',punkte:8.5,maximum:10},{name:'B',punkte:2,maximum:12}]}),
  };});
 pruef('Stimmige Punkte ergeben keinen Befund',rechnen.stimmt.length===0,rechnen.stimmt.join(','));
 pruef('Falsche Summe der Maxima wird gefunden',rechnen.maxFalsch.join(',')==='maximum',rechnen.maxFalsch.join(','));
 pruef('Falsche Summe der Punkte wird gefunden',rechnen.punkteFalsch.join(',')==='punkte',rechnen.punkteFalsch.join(','));
 pruef('Bereich ueber dem Maximum wird gefunden',rechnen.ueber.indexOf('ueber')>=0,rechnen.ueber.join(','));
 pruef('Ein Bereich allein ergibt keine Summenaussage',rechnen.einer.length===0,rechnen.einer.join(','));
 pruef('Luecke in den Punkten ergibt keine Summenaussage',
  rechnen.luecke.indexOf('punkte')<0,rechnen.luecke.join(','));
 pruef('Halbe Punkte gehen auf',rechnen.halbe.length===0,rechnen.halbe.join(','));

 /* ---------- Der Notenschluessel wird angeboten, nie angewandt ---------- */
 const schluessel=await pg.evaluate(()=>({
  voll:notenSchluessel(30,30),halb:notenSchluessel(15,30),null:notenSchluessel(0,30),
  ohne:notenSchluessel(10,0)}));
 pruef('Schluessel: alle Punkte ergeben die 6',schluessel.voll===6,schluessel.voll);
 pruef('Schluessel: die Haelfte ergibt 3.5',schluessel.halb===3.5,schluessel.halb);
 pruef('Schluessel: null Punkte ergeben die 1',schluessel.null===1,schluessel.null);
 pruef('Schluessel ohne Maximum ergibt nichts',schluessel.ohne===null,schluessel.ohne);

 /* ---------- Der Schnitt ohne Note ---------- */
 const schnitt=await pg.evaluate(()=>{
  const mit=[{note:5,gewicht:1},{note:4,gewicht:1}];
  const gemischt=[{note:5,gewicht:1},{note:null,praedikat:'Erwartungen erfüllt',gewicht:1},{note:4,gewicht:1}];
  const nurPraed=[{note:null,praedikat:'Erwartungen erfüllt',gewicht:1}];
  return {mit:notenSchnitt(mit),gemischt:notenSchnitt(gemischt),
   nurPraed:notenSchnitt(nurPraed),zahl:notenMitNote(gemischt).length};});
 pruef('Schnitt aus zwei Noten',schnitt.mit===4.5,schnitt.mit);
 pruef('Eintrag ohne Note faellt aus dem Schnitt',schnitt.gemischt===4.5,schnitt.gemischt);
 pruef('Nur ein Praedikat ergibt keinen Schnitt',schnitt.nurPraed===null,schnitt.nurPraed);
 pruef('Nur Eintraege mit Note werden gezaehlt',schnitt.zahl===2,schnitt.zahl);

 /* ---------- Was der Coach aus der Pruefung macht ---------- */
 const coach=await pg.evaluate(()=>{
  S.lang='de';
  const heute=new Date().toISOString().slice(0,10);
  const alt=new Date(Date.now()-120*86400000).toISOString().slice(0,10);
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,
   noten:[
    {id:'n1',d:heute,fach:'Mathematik',note:4,gewicht:1,quelle:'foto',thema:'Brüche',
     auswertung:[{name:'Kopfrechnen',punkte:9,maximum:10},{name:'Textaufgaben',punkte:3,maximum:12}]},
    {id:'n2',d:alt,fach:'Deutsch',note:5,gewicht:1,quelle:'foto',
     auswertung:[{name:'Aufsatz',punkte:2,maximum:10}]},
    {id:'n3',d:heute,fach:'Englisch',note:5,gewicht:1,quelle:'hand'}]};
  S.profiles=[p];
  const b=coachPruefBefunde(p);
  return {n:b.length,erst:b[0]&&b[0].bereich,fach:b[0]&&b[0].fach,
   satz:b[0]?coachPruefSatz(b[0]):'',
   /* Ein starker Bereich gehoert nicht dazu. */
   stark:b.some(x=>x.bereich==='Kopfrechnen'),
   /* Eine alte Pruefung faellt heraus. */
   alt:b.some(x=>x.bereich==='Aufsatz')};});
 pruef('Schwacher Bereich wird Befund',coach.erst==='Textaufgaben',coach.erst);
 pruef('Befund traegt das Fach',coach.fach==='Mathematik',coach.fach);
 pruef('Starker Bereich wird kein Befund',coach.stark===false);
 pruef('Pruefung aelter als 60 Tage faellt heraus',coach.alt===false);
 pruef('Satz nennt die Punkte',/3 von 12 Punkten/.test(coach.satz),coach.satz);
 pruef('Satz ohne W-Wort am Anfang',
  coach.satz.split(/(?<=[.!?])\s+/).every(x=>!/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche)/.test(x.trim())),coach.satz);

 /* ---------- Das Dranbleiben ---------- */
 const angebot=await pg.evaluate(()=>{
  const tag=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
  const pr=(tage,angebote)=>({id:'p1',d:tag(tage),fach:'Mathematik',angebote:angebote||[]});
  return {
   /* Eine nahe Pruefung ohne Angebot: faellig. */
   frisch:angebotFaellig(pr(3)),
   /* Ein zugesagtes Angebot kommt nicht wieder. */
   zugesagt:angebotFaellig(pr(3,[{d:tag(0),antwort:'ja'}])),
   /* Heute abgesagt: heute nicht noch einmal. */
   heuteNein:angebotFaellig(pr(3,[{d:tag(0),antwort:'nein'}])),
   /* Gestern abgesagt: nach einem Tag wieder. */
   gesternNein:angebotFaellig(pr(3,[{d:tag(-1),antwort:'nein'}])),
   /* Zweite Absage: erst nach zwei Tagen. */
   zweiEins:angebotFaellig(pr(5,[{d:tag(-3),antwort:'nein'},{d:tag(-1),antwort:'nein'}])),
   zweiZwei:angebotFaellig(pr(5,[{d:tag(-4),antwort:'nein'},{d:tag(-2),antwort:'nein'}])),
   /* Drei Absagen: nur noch am Vortag. */
   dreiFern:angebotFaellig(pr(5,[{d:tag(-9),antwort:'nein'},{d:tag(-7),antwort:'nein'},{d:tag(-5),antwort:'nein'}])),
   dreiVortag:angebotFaellig(pr(1,[{d:tag(-9),antwort:'nein'},{d:tag(-7),antwort:'nein'},{d:tag(-5),antwort:'nein'}])),
   /* Eine ferne Pruefung ist nicht faellig. */
   fern:angebotFaellig(pr(30)),
   /* Eine vergangene auch nicht. */
   vorbei:angebotFaellig(pr(-2)),
   absagen:pruefAbsagen(pr(3,[{d:tag(-1),antwort:'nein'},{d:tag(0),antwort:'ja'}])),
  };});
 pruef('Nahe Pruefung ohne Angebot ist faellig',angebot.frisch===true);
 pruef('Zugesagtes Angebot kommt nicht wieder',angebot.zugesagt===false);
 pruef('Nach einer Absage nicht am selben Tag',angebot.heuteNein===false);
 pruef('Nach einer Absage am naechsten Tag wieder',angebot.gesternNein===true);
 pruef('Nach zwei Absagen nicht nach einem Tag',angebot.zweiEins===false);
 pruef('Nach zwei Absagen nach zwei Tagen',angebot.zweiZwei===true);
 pruef('Nach drei Absagen schweigt die App',angebot.dreiFern===false);
 pruef('Nach drei Absagen noch einmal am Vortag',angebot.dreiVortag===true);
 pruef('Ferne Pruefung ist nicht faellig',angebot.fern===false);
 pruef('Vergangene Pruefung ist nicht faellig',angebot.vorbei===false);
 pruef('Absagen werden gezaehlt',angebot.absagen===1,angebot.absagen);

 /* ---------- Die Schirme ---------- */
 const schirm=await pg.evaluate(async()=>{
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,noten:[],pruefungen:[]};
  S.profiles=[p];S.lang='de';
  viewPruefungFoto(p,{erg:{fach:'Mathematik',datum:'2026-12-08',thema:'Brüche',
   note:null,punkte:23,maximum:30,praedikat:'Erwartungen erfüllt',
   bereiche:[{name:'Kopfrechnen',punkte:8,maximum:10},{name:'Textaufgaben',punkte:4,maximum:12}],
   zweifel:[{aufgabe:'3b',geschrieben:'der Hund',grund:'Die Antwort ist richtig, zählt aber nicht.'}]}});
  await new Promise(r=>setTimeout(r,80));
  const txt=document.body.innerText;
  const breit=[...document.querySelectorAll('main *')]
   .filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+':'+e.scrollWidth+'/'+e.clientWidth);
  return {txt,breit,ueber:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};});
 pruef('Foto-Schirm zeigt das Nachrechnen',/Nachgerechnet/.test(schirm.txt));
 pruef('Foto-Schirm zeigt die Summe der Maxima',/22/.test(schirm.txt),
  (schirm.txt.match(/.{0,40}22.{0,40}/)||[''])[0]);
 pruef('Foto-Schirm zeigt die Frage statt der Feststellung',/Zum Nachfragen/.test(schirm.txt));
 pruef('Foto-Schirm sagt, dass nicht umgerechnet wird',/nicht in eine Note umgerechnet/.test(schirm.txt));
 pruef('Foto-Schirm zeigt die schwache Stelle',/Textaufgaben/.test(schirm.txt));
 pruef('Foto-Schirm ohne Ueberlauf bei 390 px',schirm.breit.length===0&&!schirm.ueber,
  schirm.breit.join(' | '));

 const vorb=await pg.evaluate(async()=>{
  const tag=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
  const x={id:'p1',d:tag(3),fach:'Mathematik',stoff:'Bruchrechnen',angebote:[]};
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,noten:[],pruefungen:[x]};
  S.profiles=[p];S.lang='de';
  viewVorbereitung(p,x,{});
  await new Promise(r=>setTimeout(r,80));
  const txt=document.body.innerText;
  const breit=[...document.querySelectorAll('main *')]
   .filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+':'+e.scrollWidth+'/'+e.clientWidth);
  return {txt,breit,satz:angebotSatz(p,x),
   ueber:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};});
 pruef('Vorbereitung nennt den eigenen Stoff',/eigenen Stoff/.test(vorb.txt));
 pruef('Vorbereitung sagt, dass es keine Münzen gibt',/Münzen gibt es dafür keine/.test(vorb.txt));
 pruef('Vorbereitung bietet das Sprechen an',/Antwort sprechen/.test(vorb.txt));
 pruef('Angebotssatz nennt Fach und Zeit',/Mathematik/.test(vorb.satz)&&/3 Tagen/.test(vorb.satz),vorb.satz);
 pruef('Vorbereitung ohne Ueberlauf bei 390 px',vorb.breit.length===0&&!vorb.ueber,vorb.breit.join(' | '));

 /* ---------- Das Angebot auf dem Spielschirm ---------- */
 const wahl=await pg.evaluate(async()=>{
  const tag=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10);
  const x={id:'p1',d:tag(2),fach:'Mathematik',stoff:'Bruchrechnen',angebote:[]};
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,noten:[],pruefungen:[x]};
  S.profiles=[p];S.lang='de';
  viewGames(p);
  await new Promise(r=>setTimeout(r,120));
  const txt=document.body.innerText;
  const breit=[...document.querySelectorAll('main *')]
   .filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+':'+e.scrollWidth+'/'+e.clientWidth);
  /* Absagen und der Schirm darf das Angebot nicht mehr zeigen. */
  const spaeter=[...document.querySelectorAll('button')].find(b=>/Später/.test(b.textContent));
  if(spaeter)spaeter.click();
  await new Promise(r=>setTimeout(r,250));
  return {txt,breit,nachher:document.body.innerText,
   absagen:pruefAbsagen(pruefListe(S.profiles[0])[0]),
   ueber:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};});
 /* ---------- Beide Skalen im Notenschirm ---------- */
 const nz=await pg.evaluate(async()=>{
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,
   noten:[{id:'n1',d:'2026-12-01',fach:'Mathematik',note:5,gewicht:1},
    {id:'n2',d:'2026-12-05',fach:'Deutsch',stufe:'erfuellt',note:null,gewicht:1,quelle:'foto'},
    {id:'n3',d:'2026-12-08',fach:'Deutsch',stufe:'teilweise',note:null,gewicht:1,quelle:'foto'}],
   pruefungen:[]};
  S.profiles=[p];S.lang='de';
  viewNoten(p,{});
  await new Promise(r=>setTimeout(r,120));
  const txt=document.body.innerText;
  const breit=[...document.querySelectorAll('main *')]
   .filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.tagName+':'+e.scrollWidth+'/'+e.clientWidth);
  return {txt,breit,ueber:document.documentElement.scrollWidth>document.documentElement.clientWidth+2};});
 pruef('Notenschirm zeigt den Schnitt der Noten',/Schnitt 5[.,]00/.test(nz.txt),
  (nz.txt.match(/Schnitt[^\n]*/)||[''])[0]);
 pruef('Notenschirm zaehlt nur die Noten im Schnitt',!/2 Noten/.test(nz.txt));
 pruef('Notenschirm zeigt die Stufen getrennt',/Nach Erwartungsstufen/.test(nz.txt));
 pruef('Notenschirm nennt die Stufe als Wert',/Erwartungen teilweise erfüllt/.test(nz.txt));
 pruef('Fach ohne Note zeigt keinen Schnitt',/nur Stufen/.test(nz.txt));
 pruef('Notenschirm bietet beide Skalen zur Eingabe',
  /Erwartungsstufe/.test(nz.txt)&&/nicht ineinander umgerechnet/.test(nz.txt));
 pruef('Notenschirm ohne Ueberlauf bei 390 px',nz.breit.length===0&&!nz.ueber,nz.breit.join(' | '));

 /* Eine Prüfung unter der Erwartung wird ein Coach-Befund, ohne Umweg
    ueber eine Note. */
 const stufeCoach=await pg.evaluate(()=>{
  S.lang='de';
  const heute=new Date().toISOString().slice(0,10);
  const p={id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true,
   noten:[{id:'n1',d:heute,fach:'Deutsch',note:null,stufe:'teilweise',gewicht:1,quelle:'foto'},
    {id:'n2',d:heute,fach:'Englisch',note:null,stufe:'uebertroffen',gewicht:1,quelle:'foto'}]};
  S.profiles=[p];
  const b=coachPruefBefunde(p);
  return {n:b.length,fach:b[0]&&b[0].fach,stufe:b[0]&&b[0].stufe,
   satz:b[0]?coachPruefSatz(b[0]):'',
   gut:b.some(x=>x.stufe==='uebertroffen')};});
 pruef('Prüfung unter der Erwartung wird Befund',
  stufeCoach.n===1&&stufeCoach.fach==='Deutsch',stufeCoach.n+'/'+stufeCoach.fach);
 pruef('Übertroffene Prüfung wird kein Befund',stufeCoach.gut===false);
 pruef('Der Satz nennt die Stufe, keine Note',
  /teilweise erfüllt/.test(stufeCoach.satz)&&!/Note/.test(stufeCoach.satz),stufeCoach.satz);

 pruef('Spielschirm zeigt das Angebot',/Sollen wir dafür üben/.test(wahl.txt),
  (wahl.txt.match(/.{0,60}üben.{0,20}/)||[''])[0]);
 pruef('Spielschirm bietet Jetzt und Später',
  /Jetzt üben/.test(wahl.txt)&&/Später/.test(wahl.txt));
 pruef('Angebot ohne Ueberlauf bei 390 px',wahl.breit.length===0&&!wahl.ueber,wahl.breit.join(' | '));
 pruef('Später nimmt das Angebot weg',!/Sollen wir dafür üben/.test(wahl.nachher),
  (wahl.nachher.match(/.{0,50}Sollen wir.{0,30}/)||[''])[0]);
 pruef('Später wird als Absage festgehalten',wahl.absagen===1,wahl.absagen);

 /* Ein Fehler der Ablage in der Werkbank zaehlt nicht: dort gibt es
    keine IndexedDB. Jeder andere Seitenfehler schon. */
 const echte=perr.filter(x=>!/reading 'write'|IDB|indexedDB/i.test(x));
 pruef('Keine Seitenfehler',echte.length===0,echte.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  ['+x+']':''));}
 console.log((aus.length-schlecht)+'/'+aus.length+' Prüfungen bestanden');
 process.exit(schlecht?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
