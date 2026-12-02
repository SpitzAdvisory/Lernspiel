/* Der Schluessel des Wortschatzes reist ueber die Datenablage.

   Vorher stand er allein in der IndexedDB des einzelnen Geraets, und das
   Kennwort war auf jedem Telefon, jedem iPad und jedem Rechner neu
   einzugeben. Jetzt legt die Freischaltung ihn zusaetzlich in die
   Datenablage, und ein Geraet ohne eigenen Schluessel holt ihn beim Start
   von dort. Geprueft wird: er wird abgelegt, er wird gelesen, ein Geraet
   mit eigenem Schluessel ruehrt die Ablage nicht an, und nichts davon
   wirft einen Fehler, wenn die Ablage fehlt oder Unsinn enthaelt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-schluessel';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
 pruef('Die App kennt das Ablegen',/async function schluesselInAblage\(/.test(roh));
 pruef('Die App kennt das Holen',/async function wortschatzAusAblage\(/.test(roh));
 pruef('Die Freischaltung legt ab',/await schluesselInAblage\(d\.schluessel\);/.test(roh));
 pruef('Der Start holt',/ await wortschatzAusAblage\(\);/.test(roh));
 /* Geholt wird erst, wenn die Ablage steht - also nach loadAll. */
 const iStore=roh.indexOf('S.store=new DbxStore();');
 const iHol=roh.indexOf('await wortschatzAusAblage();');
 pruef('Geholt wird erst nach dem Verbinden',iStore>0&&iHol>iStore,iStore+' / '+iHol);

 const encPfad=path.join(W,'vocabulaire.enc'), schlPfad=path.join(W,'schluessel.txt');
 const habeBeides=fs.existsSync(encPfad)&&fs.existsSync(schlPfad);
 if(habeBeides)fs.copyFileSync(encPfad,path.join(D,'vocabulaire.enc'));
 /* Seit V138 holt die App auch prononciation.enc. Fehlt die Datei, bleibt
    das ohne Folgen fuer diesen Test, aber sie gehoert mitkopiert. */
 const lautPfad=path.join(W,'prononciation.enc');
 if(fs.existsSync(lautPfad))fs.copyFileSync(lautPfad,path.join(D,'prononciation.enc'));

 /* Erst lesen, dann den Kopf schreiben: umgekehrt stand der Kopf schon,
    wenn eine Datei fehlte, und der zweite writeHead riss den Lauf ab. */
 const srv=http.createServer((q,r)=>{
  let inhalt=null;
  try{
   const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
   inhalt=fs.readFileSync(f);
  }catch(e){ r.writeHead(404); return r.end(); }
  r.writeHead(200); r.end(inhalt);}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 /* Eine Ablage aus Papier: sie merkt sich, was geschrieben und gelesen wird. */
 await pg.evaluate(()=>{
  window.__ablage={};window.__gelesen=[];window.__geschrieben=[];
  S.store={kind:'test',
   async read(p){window.__gelesen.push(p);
    if(!(p in window.__ablage))throw new Error('not found');
    return window.__ablage[p];},
   async write(p,o){window.__geschrieben.push(p);window.__ablage[p]=o;},
   async list(){return [];}};
 });

 if(habeBeides){
  const schl=fs.readFileSync(schlPfad,'utf8').trim();

  const abgelegt=await pg.evaluate(async s=>{
   await schluesselInAblage(s);
   return {geschrieben:window.__geschrieben.slice(),
           inhalt:(window.__ablage['schluessel.json']||{}).schluessel===s};},schl);
  pruef('Der Schlüssel wird in die Ablage geschrieben',
   abgelegt.geschrieben.length===1&&abgelegt.geschrieben[0]==='schluessel.json',
   abgelegt.geschrieben.join(' | '));
  pruef('Er steht unverändert darin',abgelegt.inhalt===true);

  /* Ein frisches Gerät: nichts in der IndexedDB, der Schlüssel in der Ablage. */
  const geholt=await pg.evaluate(async()=>{
   await IDB.del('kv','wortschatzSchluessel');
   window.__gelesen=[];
   const n=await wortschatzAusAblage();
   return {n,gelesen:window.__gelesen.slice(),
    themen:FRTOPICS.filter(x=>/^dd[789]-\d/.test(x.id)).length,
    inIdb:!!await IDB.get('kv','wortschatzSchluessel')};});
  pruef('Ein Gerät ohne Schlüssel liest die Ablage',
   geholt.gelesen.indexOf('schluessel.json')>=0,geholt.gelesen.join(' | '));
  pruef('Der Wortschatz steht danach bereit',geholt.themen===51,geholt.themen+' von 51');
  pruef('Der Schlüssel liegt danach auch im Gerät',geholt.inIdb===true);

  /* Ein Gerät, das den Schlüssel schon hat, rührt die Ablage nicht an. */
  const schon=await pg.evaluate(async()=>{
   window.__gelesen=[];
   const n=await wortschatzAusAblage();
   return {n,gelesen:window.__gelesen.slice()};});
  pruef('Ein Gerät mit Schlüssel liest nichts',
   schon.n===0&&schon.gelesen.length===0,schon.n+' / '+schon.gelesen.join(' | '));
 }

 /* Fehlt die Datei oder steht Unsinn darin, läuft die App weiter. */
 const robust=await pg.evaluate(async()=>{
  const r={};
  await IDB.del('kv','wortschatzSchluessel');
  delete window.__ablage['schluessel.json'];
  try{r.fehlt=await wortschatzAusAblage();}catch(e){r.fehlt='Fehler: '+e.message;}
  window.__ablage['schluessel.json']={schluessel:'nicht-base64-!!'};
  try{r.unsinn=await wortschatzAusAblage();}catch(e){r.unsinn='Fehler: '+e.message;}
  const alt=S.store;S.store=null;
  try{r.ohneAblage=await wortschatzAusAblage();await schluesselInAblage('x');}
  catch(e){r.ohneAblage='Fehler: '+e.message;}
  S.store=alt;
  return r;});
 pruef('Eine fehlende Datei wirft nicht',robust.fehlt===0,robust.fehlt);
 pruef('Unsinn in der Datei wirft nicht',robust.unsinn===0,robust.unsinn);
 pruef('Ohne Ablage wirft nichts',robust.ohneAblage===0,robust.ohneAblage);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
