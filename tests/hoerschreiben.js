/* Hören beim Schreiben.

   Die Untersuchung vom 13.12.2026 verlangt, dass der Klang die
   Schreibung stützt. Zugleich darf das Wort nicht vorweg verraten
   werden, sonst wird aus dem Abrufen ein Diktat. Geprüft wird darum
   beides: der Ton steht bereit, sobald etwas geschrieben ist, und
   vorher nicht. Im Fokuslauf, wo es nur um die Schreibung geht, steht
   er von Anfang an bereit.

   Dazu die Handschrift: der Vermittler hält den Schlüssel, und seine
   Vorgabe gilt auf jedem Gerät. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/hoertest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof tafelBlock==='function'&&typeof schriftPruefen==='function');

 /* ---------- 1 Die Tafel ---------- */
 const tafel=await pg.evaluate(async(fokus)=>{
  S.lang='de';
  const mach=(de,fr)=>({type:'input',fr:true,nat:de,answer:fr,accept:[],
   id:'w-'+fr,topic:'tp',difficulty:1,prompt:'Schreibe auf Französisch:\n'+de});
  const woerter=[['Strasse','la rue'],['er heisst','il s’appelle'],
   ['gross','grand'],['wir beginnen','nous commençons'],['sie hebt','elle lève']];
  const block={type:'tafel',id:'tafel-h',topic:'tp',difficulty:1,fr:true,
   fokus:fokus||undefined,
   prompt:'Schreibe die fünf Wörter auf Französisch.',
   teile:woerter.map(([de,fr])=>({de,fr,accept:[],sound:fr,quelle:mach(de,fr)})),
   answer:woerter.map(x=>x[1]).join(', ')};
  const platz=document.createElement('div');document.body.appendChild(platz);
  const R={id:'t',players:[TEST_PLAYER],game:FRV_GAME,mode:'tafel',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:5,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity,
   fokus:fokus||null};
  S.run=R;
  const Q=prepare(block,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  await new Promise(r=>setTimeout(r,150));
  const toene=()=>[...document.querySelectorAll('.tafelton')].filter(x=>!x.disabled).length;
  const erg={vorher:toene()};
  const felder=[...document.querySelectorAll('.tafelfeld')];
  felder[2].value='gran';felder[2].dispatchEvent(new Event('input',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  erg.nachEinerZeile=toene();
  erg.dieseZeile=!document.querySelectorAll('.tafelton')[2].disabled;
  erg.hinweis=(document.querySelector('.hint')||{}).textContent||'';
  platz.remove();
  return erg;},null);
 pruef('Ohne Eingabe schweigt die Tafel',tafel.vorher===0,tafel.vorher);
 pruef('Die geschriebene Zeile darf hören',tafel.dieseZeile===true,String(tafel.dieseZeile));
 pruef('Nur diese eine Zeile',tafel.nachEinerZeile===1,tafel.nachEinerZeile);
 pruef('Der Hinweis nennt den Ton',/🔊/.test(tafel.hinweis),tafel.hinweis);

 /* ---------- 2 Der Fokuslauf ---------- */
 const fok=await pg.evaluate(async()=>{
  S.lang='de';
  const mach=(de,fr)=>({type:'input',fr:true,nat:de,answer:fr,accept:[],
   id:'f-'+fr,topic:'tp',difficulty:1,prompt:'x'});
  const woerter=[['sie hebt','elle lève'],['Mutter','la mère'],['Bruder','le frère'],
   ['sehr','très'],['Schüler','élève']];
  const block={type:'tafel',id:'tafel-f',topic:'tp',difficulty:1,fr:true,fokus:'akzent',
   prompt:'Schreibe die fünf Wörter.',
   teile:woerter.map(([de,fr])=>({de,fr,accept:[],sound:fr,quelle:mach(de,fr)})),
   answer:woerter.map(x=>x[1]).join(', ')};
  const platz=document.createElement('div');document.body.appendChild(platz);
  const R={id:'t2',players:[TEST_PLAYER],game:FRV_GAME,mode:'tafel',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:4,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity,
   fokus:'akzent'};
  S.run=R;
  const Q=prepare(block,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  await new Promise(r=>setTimeout(r,150));
  const erg={toene:[...document.querySelectorAll('.tafelton')].filter(x=>!x.disabled).length,
   marken:document.querySelectorAll('.tafelmarke .mk.heiss').length};
  platz.remove();
  return erg;});
 pruef('Im Fokuslauf steht der Ton von Anfang an bereit',fok.toene===5,fok.toene);
 pruef('Die geübte Stelle ist markiert',fok.marken>0,fok.marken);

 /* ---------- 3 Die einzelne Schreibaufgabe ---------- */
 const einzeln=await pg.evaluate(async()=>{
  S.lang='de';
  const it={type:'input',fr:true,nat:'Löwe',answer:'le lion',accept:[],id:'e1',
   topic:'tp',difficulty:1,prompt:'Schreibe auf Französisch:\nLöwe',
   sound:'le lion',soundTipp:true};
  const R={id:'t3',players:[TEST_PLAYER],game:FRV_GAME,mode:'classic',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:25,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
  S.run=R;
  const Q=prepare(it,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  await new Promise(r=>setTimeout(r,150));
  const knopf=()=>document.querySelector('.prompt .sndb');
  const erg={da:!!knopf(),vorher:knopf()?knopf().disabled:null};
  const feld=document.querySelector('input.answerbox');
  feld.value='le lio';feld.dispatchEvent(new Event('input',{bubbles:true}));
  await new Promise(r=>setTimeout(r,60));
  erg.nachher=knopf()?knopf().disabled:null;
  return erg;});
 pruef('Die Schreibaufgabe hat einen Tonknopf',einzeln.da===true,String(einzeln.da));
 pruef('Vor dem Schreiben bleibt er gesperrt',einzeln.vorher===true,String(einzeln.vorher));
 pruef('Nach dem ersten Zeichen gibt er frei',einzeln.nachher===false,String(einzeln.nachher));

 /* ---------- 4 Der Wortschatz baut die Aufgabe mit Ton ---------- */
 const gebaut=await pg.evaluate(()=>{
  const tp=(typeof FRTOPICS!=='undefined'&&FRTOPICS.length)?FRTOPICS[0]:null;
  if(!tp)return {ok:null};
  let mitTon=0,ohne=0;
  for(let k=0;k<12;k++){const x=frType(tp);
   if(x&&x.sound&&x.soundTipp)mitTon++;else ohne++;}
  return {mitTon,ohne};});
 pruef('Jede gebaute Schreibaufgabe trägt den Ton',
   gebaut.ok===null||gebaut.ohne===0,JSON.stringify(gebaut));

 /* ---------- 5 Die Handschrift haengt am Vermittler ---------- */
 const schrift=await pg.evaluate(async()=>{
  const erg={};
  await IDB.del('kv','apiKey').catch(()=>{});
  await IDB.del('kv','proxyUrl').catch(()=>{});
  erg.vorgabe=await schriftPruefen();
  erg.spiel=blattSpiel(FRV_GAME);
  await IDB.set('kv','proxyUrl','aus');
  erg.abgeschaltet=await schriftPruefen();
  erg.spielAus=blattSpiel(FRV_GAME);
  erg.mathe=blattSpiel(MATH_GAME);
  await IDB.del('kv','proxyUrl').catch(()=>{});
  await schriftPruefen();
  return erg;});
 pruef('Mit der Vorgabe des Vermittlers steht die Handschrift bereit',
   schrift.vorgabe===true,String(schrift.vorgabe));
 pruef('Das Sprachspiel bekommt damit das Blatt',schrift.spiel===true,String(schrift.spiel));
 pruef('«aus» schaltet den Vermittler für dieses Gerät ab',
   schrift.abgeschaltet===false,String(schrift.abgeschaltet));
 pruef('Ohne Vermittler kein Blatt in der Sprache',schrift.spielAus===false,String(schrift.spielAus));
 pruef('Das Rechnen hat das Blatt immer',schrift.mathe===true,String(schrift.mathe));

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
