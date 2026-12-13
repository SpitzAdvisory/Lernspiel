/* Stift oder Tastatur, und die Liste der Neuerungen.

   Urs hat am 13.12.2026 beides verlangt: eine Wahl zwischen Stift und
   Tastatur, die auch in der Grammatik gilt, und Release Notes in der
   App. Geprüft wird, dass die Form erst beim Anzeigen entschieden wird,
   dass der Umschalter an der Aufgabe wirkt und dass die Liste steht. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/schreibtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:900,height:1100}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof schreibForm==='function'&&typeof viewNeuigkeiten==='function');

 const r=await pg.evaluate(async()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  S.lang='de';
  await schriftPruefen();
  p('Die Erkennung steht bereit',SCHRIFTOK===true,String(SCHRIFTOK));

  /* 1 Die Wahl am Gerät. */
  schreibWeiseSetzen('auto');
  p('Ohne Wahl gilt automatisch',schreibWeise()==='auto',schreibWeise());
  schreibWeiseSetzen('stift');
  p('Die Wahl hält',schreibWeise()==='stift',schreibWeise());
  p('Mit Stift wird von Hand geschrieben',schreibStift()===true);
  schreibWeiseSetzen('tastatur');
  p('Mit Tastatur nicht',schreibStift()===false);

  /* 2 Umschaltbar ist nur, was kurz genug ist. */
  const kurz={type:'input',fr:true,nat:'Löwe',answer:'le lion'};
  const lang={type:'input',fr:true,nat:'Satz',
   answer:'je voudrais bien savoir comment cela se passe demain matin'};
  const wahl={type:'single',options:['a','b'],correct:0};
  p('Eine kurze Schreibaufgabe ist umschaltbar',schreibUmschaltbar(kurz)===true);
  p('Eine lange nicht',schreibUmschaltbar(lang)===false,String(lang.answer.length));
  p('Eine Auswahlaufgabe nicht',schreibUmschaltbar(wahl)===false);

  /* 3 Die Form entsteht beim Anzeigen. «auto» lässt die Aufgabe, wie
     sie gebaut wurde. */
  schreibWeiseSetzen('auto');
  p('Mit auto bleibt die Aufgabe, wie sie gebaut wurde',
    schreibForm(kurz).type==='input'
    &&schreibForm({type:'handwrite',fr:true,solution:'le lion',answer:'le lion'}).type==='handwrite');
  schreibWeiseSetzen('tastatur');
  p('Mit Tastatur bleibt es ein Feld',schreibForm(kurz).type==='input',schreibForm(kurz).type);
  schreibWeiseSetzen('stift');
  const f=schreibForm(kurz);
  p('Mit Stift wird daraus ein Blatt',f.type==='handwrite',f.type);
  p('Die Lösung geht mit',f.solution==='le lion',f.solution);
  p('Die lange Aufgabe bleibt getippt',schreibForm(lang).type==='input',schreibForm(lang).type);
  /* Und zurück: eine Aufgabe, die von Hand gebaut wurde. */
  const hand={type:'handwrite',fr:true,solution:'le lion',answer:'le lion'};
  schreibWeiseSetzen('tastatur');
  p('Mit Tastatur wird aus dem Blatt ein Feld',schreibForm(hand).type==='input',
    schreibForm(hand).type);
  p('Die Antwort geht mit',schreibForm(hand).answer==='le lion',schreibForm(hand).answer);

  /* 4 Auch die Grammatik. */
  schreibWeiseSetzen('stift');
  const gram={type:'input',fr:true,nat:'wir beginnen',answer:'nous commençons',
   prompt:'Setze die Form ein:\nnous (commencer)'};
  p('Eine Grammatikaufgabe wird von Hand geschrieben',
    schreibForm(gram).type==='handwrite',schreibForm(gram).type);
  /* Das Rechnen bleibt aussen vor: es hat seine eigene Rechenart. */
  p('Eine Rechenaufgabe bleibt getippt',
    schreibUmschaltbar({type:'input',answer:'42'},MATH_GAME)===false);
  p('Eine Zahl als Antwort bleibt getippt',
    schreibUmschaltbar({type:'input',answer:'1 250',spr:'de'},DE_GAME)===false);

  /* 4b Deutsch und Englisch schreiben sich ebenfalls von Hand. */
  p('Die Sprache kommt vom Eintrag',schreibSprache({fr:true})==='fr'
    &&schreibSprache({spr:'en'})==='en'&&schreibSprache({spr:'de'})==='de');
  p('Sonst vom Spiel',schreibSprache({type:'input'},DE_GAME)==='de'
    &&schreibSprache({type:'input'},OW_GAME)==='en'
    &&schreibSprache({type:'input'},FRV_GAME)==='fr',
    [schreibSprache({type:'input'},DE_GAME),schreibSprache({type:'input'},OW_GAME),
     schreibSprache({type:'input'},FRV_GAME)].join('|'));
  p('Das Rechnen hat keine Sprache',schreibSprache({type:'input'},MATH_GAME)===null,
    String(schreibSprache({type:'input'},MATH_GAME)));
  const deutsch={type:'input',answer:'Fahrrad',nat:'bicycle'};
  const englisch={type:'input',answer:'bicycle',spr:'en'};
  p('Eine deutsche Schreibaufgabe wird von Hand geschrieben',
    schreibForm(deutsch,DE_GAME).type==='handwrite',schreibForm(deutsch,DE_GAME).type);
  p('Eine englische auch',schreibForm(englisch,OW_GAME).type==='handwrite',
    schreibForm(englisch,OW_GAME).type);

  /* 4c Der Vergleich je Sprache. */
  p('Gross und klein zählt nicht',schriftGleich('haus','Haus','de')===true);
  p('Das scharfe s gilt als ss',schriftGleich('Strasse','Straße','de')===true);
  p('Umgekehrt ebenso',schriftGleich('Straße','Strasse','de')===true);
  p('Ein Umlaut zählt',schriftGleich('Hase','Häse','de')===false);
  p('Ein Akzent zählt',schriftGleich('eleve','élève','fr')===false);
  p('Der Apostroph wird vereinheitlicht',schriftGleich('don’t','don\'t','en')===true);
  p('Der Punkt am Schluss stört nicht',schriftGleich('the house.','the house','en')===true);
  p('Ein anderes Wort bleibt falsch',schriftGleich('mouse','house','en')===false);
  p('Ohne Sprache bleibt das scharfe s stehen',schriftGleich('Strasse','Straße')===false);

  /* 5 Die Liste der Neuerungen. */
  const n=neuigkeiten(APPVER);
  p('Die laufende Fassung hat Einträge',n.length>0,n.length);
  p('Jeder Eintrag hat Titel und Text',n.every(x=>x.titel&&x.text));
  p('Die Marken stammen aus der Liste',NEU_SEIT.tafel==='V166'&&!!NEU_SEIT.stiftwahl,
    JSON.stringify(NEU_SEIT));
  const alle=NEUIGKEITEN.every(e=>['de','en','fr'].every(s=>Array.isArray(e[s])&&e[s].length));
  p('Jede Fassung steht in drei Sprachen',alle===true);
  const gleich=NEUIGKEITEN.every(e=>e.de.length===e.en.length&&e.de.length===e.fr.length);
  p('Die Sprachen haben gleich viele Einträge',gleich===true);
  return a;});
 for(const [ok,n,x] of r)pruef(n,ok,x);

 /* 6 Der Umschalter an der Aufgabe. */
 const schalter=await pg.evaluate(async()=>{
  S.lang='de';schreibWeiseSetzen('tastatur');
  const it={type:'input',fr:true,nat:'Löwe',answer:'le lion',id:'s1',topic:'tp',
   difficulty:1,prompt:'Schreibe auf Französisch:\nLöwe'};
  const R={id:'s',players:[TEST_PLAYER],game:FRV_GAME,mode:'classic',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:25,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
  S.run=R;
  const Q=prepare(it,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  await new Promise(r=>setTimeout(r,150));
  const erg={feldZuerst:!!document.querySelector('input.answerbox'),
   blattZuerst:!!document.querySelector('.padwrap,canvas')};
  const knopf=document.querySelector('.schreibschalt');
  erg.knopfDa=!!knopf;
  if(knopf){knopf.click();await new Promise(r=>setTimeout(r,200));}
  erg.nachher=schreibWeise();
  erg.blattDanach=!!document.querySelector('canvas');
  erg.feldDanach=!!document.querySelector('input.answerbox');
  /* Die Aufgabe selbst bleibt unverändert: nur die Darstellung wechselt. */
  erg.aufgabeTyp=Q.item.type;
  const zurueck=document.querySelector('.schreibschalt');
  if(zurueck){zurueck.click();await new Promise(r=>setTimeout(r,200));}
  erg.wiederFeld=!!document.querySelector('input.answerbox');
  erg.wiederWeise=schreibWeise();
  return erg;});
 pruef('Zuerst steht ein Feld da',schalter.feldZuerst===true,String(schalter.feldZuerst));
 pruef('Der Umschalter steht an der Aufgabe',schalter.knopfDa===true,String(schalter.knopfDa));
 pruef('Ein Tipp setzt die Wahl auf Stift',schalter.nachher==='stift',schalter.nachher);
 pruef('Danach steht das Blatt da',schalter.blattDanach===true,String(schalter.blattDanach));
 pruef('Das Feld ist weg',schalter.feldDanach===false,String(schalter.feldDanach));
 pruef('Die Aufgabe selbst bleibt ein Feld',schalter.aufgabeTyp==='input',schalter.aufgabeTyp);
 pruef('Der zweite Tipp führt zurück',schalter.wiederFeld===true&&schalter.wiederWeise==='tastatur',
   schalter.wiederWeise);

 /* 7 Die Seite mit den Neuerungen. */
 const seite=await pg.evaluate(async()=>{
  S.lang='de';
  try{localStorage.removeItem('spitz.neuFassung');}catch(_){}
  const vorher=neuFassungOffen();
  viewNeuigkeiten(TEST_PLAYER,{});
  await new Promise(r=>setTimeout(r,150));
  const txt=document.querySelector('main').textContent;
  return {vorher,zeilen:document.querySelectorAll('.neuzeile').length,
   fassung:txt.indexOf(APPVER)>=0,
   zeigen:[...document.querySelectorAll('button')].filter(x=>x.textContent.trim()===t('neuZeigen')).length,
   frueher:txt.indexOf(t('neuAelter'))>=0,
   nachher:neuFassungOffen()};});
 pruef('Nach einer Aktualisierung steht die Seite aus',seite.vorher===true,String(seite.vorher));
 pruef('Die Seite nennt die Fassung',seite.fassung===true,String(seite.fassung));
 pruef('Jede Neuerung steht als Zeile',seite.zeilen>=3,seite.zeilen);
 pruef('Mindestens ein Knopf führt hin',seite.zeigen>=1,seite.zeigen);
 pruef('Frühere Fassungen stehen darunter',seite.frueher===true,String(seite.frueher));
 pruef('Nach dem Lesen geht sie nicht mehr von selbst auf',seite.nachher===false,
   String(seite.nachher));

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
