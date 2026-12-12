/* Das Nachrichtenband: neue Fassung melden, Text ausrichten, und vor allem
   NICHT mitten in einem Durchgang stoeren - ein Neuladen wuerde die laufende
   Runde verwerfen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner, und die Seite wird hier selbst hingelegt. Bis zum
   12.12.2026 bediente sich diese Datei aus dem geteilten
   /tmp/claude-0/wtest und prüfte damit die Seite des letzten
   Sammellaufs: eine Änderung am Band lief grün durch, ohne je geladen
   worden zu sein. */
const D='/tmp/claude-0/bandtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];
const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

async function mitAntwort(b,antwort,was){
 const ctx=await b.newContext({viewport:{width:1000,height:900},hasTouch:true});
 await ctx.route('**/nachricht.json*',r=>{
  if(antwort===null)return r.fulfill({status:404,body:''});
  r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(antwort)});});
 const pg=await ctx.newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof nachrichtZeigen==='function');
 await pg.waitForTimeout(900);
 const r=await pg.evaluate(was);
 await ctx.close();
 return {r,perr};
}

(async()=>{
 const b=await chromium.launch();
 const lies=()=>{const e=document.querySelector('.band');
  return e?{txt:e.innerText.replace(/\s+/g,' ').trim(),
   knopf:!!e.querySelector('.bandBtn'),zu:!!e.querySelector('.bandZu')}:null;};

 /* 1. Gleiche Fassung, kein Text: kein Band. */
 let a=await mitAntwort(b,{fassung:APPVER_PLATZ(),stand:'1',text:{de:''}},lies);
 pruef('Gleiche Fassung, kein Text: kein Band',a.r===null,JSON.stringify(a.r));

 /* 2. Neuere Fassung: Band mit Ladeknopf. */
 a=await mitAntwort(b,{fassung:'V999',stand:'2',text:{de:''}},lies);
 pruef('Neue Fassung meldet sich',!!a.r&&/V999/.test(a.r.txt),a.r&&a.r.txt);
 pruef('Band hat einen Ladeknopf',!!a.r&&a.r.knopf);
 pruef('Band laesst sich wegtippen',!!a.r&&a.r.zu);

 /* 3. Text und neue Fassung stehen nebeneinander. Vor dem 12.12.2026
    gewann der Text, und der Ladeknopf blieb aus; weil jede Lieferung
    einen Text trug, hat seit Wochen kein Gerät zum Laden
    aufgefordert. */
 a=await mitAntwort(b,{fassung:'V999',stand:'3',text:{de:'Znacht in zehn Minuten.',en:'Dinner in ten minutes.'}},lies);
 pruef('Freier Text wird gezeigt',!!a.r&&/zehn Minuten|ten minutes/.test(a.r.txt),a.r&&a.r.txt);
 pruef('Neben dem Text steht der Ladeknopf',!!a.r&&a.r.knopf,a.r&&a.r.txt);
 pruef('Neben dem Text steht die Fassung',!!a.r&&/V999/.test(a.r.txt),a.r&&a.r.txt);

 /* 3b. Derselbe Text bei gleicher Fassung: kein Ladeknopf. */
 a=await mitAntwort(b,{fassung:APPVER_PLATZ(),stand:'3b',text:{de:'Znacht in zehn Minuten.',en:'Dinner in ten minutes.'}},lies);
 pruef('Ohne neue Fassung kein Ladeknopf',!!a.r&&!a.r.knopf,a.r&&a.r.txt);

 /* 4. Keine Datei erreichbar: kein Band, kein Fehler. */
 a=await mitAntwort(b,null,lies);
 pruef('Ohne Datei bleibt es still',a.r===null&&a.perr.length===0,
  (a.r?'Band da':'kein Band')+', Fehler '+a.perr.length);

 /* 5. Mitten im Durchgang stoert nichts. */
 a=await mitAntwort(b,{fassung:'V999',stand:'5',text:{de:''}},()=>{
  document.querySelectorAll('.band').forEach(e=>e.remove());
  S.run={ended:false};
  NACHRICHT_OFFEN={art:'fassung',fassung:'V999',schluessel:'v:lauf'};
  nachrichtZeigen();
  const waehrend=!!document.querySelector('.band');
  S.run.ended=true;
  nachrichtZeigen();
  const danach=!!document.querySelector('.band');
  return {waehrend,danach};});
 pruef('Mitten im Durchgang kein Band',a.r&&a.r.waehrend===false,JSON.stringify(a.r));
 pruef('Nach dem Durchgang kommt es nach',a.r&&a.r.danach===true,JSON.stringify(a.r));

 /* 6. Ein Text, einmal weggetippt, bleibt weg. */
 a=await mitAntwort(b,{fassung:APPVER_PLATZ(),stand:'6',text:{de:'Znacht.',en:'Dinner.'}},()=>{
  const zu=document.querySelector('.band .bandZu');
  if(zu)zu.click();
  const nachKlick=!!document.querySelector('.band');
  const gemerkt=localStorage.getItem('spitz.band');
  nachrichtZeigen();
  return {nachKlick,wieder:!!document.querySelector('.band'),gemerkt};});
 pruef('Wegtippen entfernt das Band',a.r&&a.r.nachKlick===false,JSON.stringify(a.r));
 pruef('Derselbe Text meldet sich nicht erneut',a.r&&a.r.wieder===false,JSON.stringify(a.r));
 pruef('Die Entscheidung wird gemerkt',a.r&&/^t:/.test(a.r.gemerkt||''),a.r&&a.r.gemerkt);

 /* 6b. Eine neue Fassung dagegen kommt wieder. Ein einziges Tippen
    darf ein Gerät nicht dauerhaft auf der alten Fassung halten; genau
    daran ist die Auslieferung vom 12.12.2026 gescheitert. */
 a=await mitAntwort(b,{fassung:'V999',stand:'6b',text:{de:''}},()=>{
  const zu=document.querySelector('.band .bandZu');
  if(zu)zu.click();
  const nachKlick=!!document.querySelector('.band');
  const gemerkt=localStorage.getItem('spitz.band');
  NACHRICHT_OFFEN={txt:'',fassung:'V999',schluessel:'v:V999|'};
  nachrichtZeigen();
  return {nachKlick,wieder:!!document.querySelector('.band'),gemerkt};});
 pruef('Wegtippen entfernt auch das Fassungsband',a.r&&a.r.nachKlick===false,JSON.stringify(a.r));
 pruef('Die neue Fassung meldet sich wieder',a.r&&a.r.wieder===true,JSON.stringify(a.r));
 pruef('Ein Fassungsband wird nicht als erledigt gemerkt',
  a.r&&!/^v:/.test(a.r.gemerkt||''),a.r&&a.r.gemerkt);

 /* 8. Das Band laedt von selbst, sobald die Frist abgelaufen ist. */
 a=await mitAntwort(b,{fassung:'V999',stand:'8',text:{de:''}},async()=>{
  document.querySelectorAll('.band').forEach(e=>e.remove());
  let ziel=null;
  bandLadeJetzt=u=>{ziel=u;};          /* nicht wirklich neu laden */
  BAND_FRIST=2;
  NACHRICHT_OFFEN={txt:'',fassung:'V999',schluessel:'v:V999|'};
  nachrichtZeigen();
  const sofort=ziel;
  await new Promise(r=>setTimeout(r,3500));
  return {sofort,ziel,weg:!document.querySelector('.band')===false};});
 pruef('Vor Ablauf wird nicht geladen',a.r&&a.r.sofort===null,JSON.stringify(a.r));
 pruef('Nach Ablauf laedt es von selbst',a.r&&a.r.ziel==='V999',JSON.stringify(a.r));

 /* 9. Waehrend eines Durchgangs laeuft die Frist nicht ab. */
 a=await mitAntwort(b,{fassung:'V999',stand:'9',text:{de:''}},async()=>{
  document.querySelectorAll('.band').forEach(e=>e.remove());
  let ziel=null;
  bandLadeJetzt=u=>{ziel=u;};
  BAND_FRIST=2;
  S.run={ended:false};
  NACHRICHT_OFFEN={txt:'',fassung:'V999',schluessel:'v:V999|'};
  nachrichtZeigen();                    /* kein Band waehrend des Spiels */
  S.run=null;
  nachrichtZeigen();                    /* jetzt kommt es */
  S.run={ended:false};                  /* und das Spiel geht weiter */
  await new Promise(r=>setTimeout(r,3500));
  const waehrend=ziel;
  S.run=null;
  await new Promise(r=>setTimeout(r,3000));
  return {waehrend,danach:ziel};});
 pruef('Im Durchgang laedt nichts von selbst',a.r&&a.r.waehrend===null,JSON.stringify(a.r));
 pruef('Nach dem Durchgang laedt es nach',a.r&&a.r.danach==='V999',JSON.stringify(a.r));

 /* 7. Die ausgelieferte Datei passt zur ausgelieferten Fassung. */
 const roh=fs.readFileSync(path.join(__dirname,'..','nachricht.json'),'utf8');
 let d=null,heil=true;try{d=JSON.parse(roh);}catch(e){heil=false;}
 pruef('nachricht.json ist gueltiges JSON',heil);
 const app=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 const ver=(app.match(/const APPVER='([^']+)'/)||[])[1];
 pruef('nachricht.json nennt die ausgelieferte Fassung',!!d&&d.fassung===ver,
  (d&&d.fassung)+' gegen '+ver);
 pruef('nachricht.json hat ein Textfeld je Sprache',
  !!d&&d.text&&'de' in d.text&&'en' in d.text&&'fr' in d.text);

 /* Nur eine neuere Fassung darf melden. */
 {
  const ctx=await b.newContext({viewport:{width:900,height:800}});
  const pg=await ctx.newPage();
  await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
  await pg.waitForFunction(()=>typeof fassungNeuer==='function');
  const r=await pg.evaluate(()=>({
   neuer:fassungNeuer('V99','V86'),
   gleich:fassungNeuer('V86','V86'),
   aelter:fassungNeuer('V85','V86'),
   zehner:fassungNeuer('V100','V99'),
   krumm:fassungNeuer('2026-11-01','V86'),
   krummGleich:fassungNeuer('x','x')}));
  pruef('Neuere Fassung meldet',r.neuer===true);
  pruef('Gleiche Fassung meldet nicht',r.gleich===false);
  pruef('Aeltere Fassung meldet nicht',r.aelter===false,r.aelter);
  pruef('Zweistellig wird als Zahl verglichen',r.zehner===true,r.zehner);
  pruef('Fremde Form faellt auf Ungleichheit zurueck',r.krumm===true&&r.krummGleich===false);
  await ctx.close();
 }

 let f=0;
 aus.forEach(x=>{if(x[0]==='FAIL')f++;console.log('  '+x[0]+'  '+x[1]+(x[2]?'   '+x[2]:''));});
 console.log('\n'+(f?('FEHLER: '+f):'alles gut'));
 await b.close();srv.close();process.exit(f?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});

function APPVER_PLATZ(){
 const app=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 return (app.match(/const APPVER='([^']+)'/)||[])[1];
}
