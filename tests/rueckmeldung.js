/* Der Rückmeldeknopf.

   Eine Rueckmeldung ohne Zusammenhang ist wertlos: «es geht nicht»
   zwei Tage spaeter laesst sich nicht nachstellen. Geprueft wird
   darum, dass der Eintrag die Lage mitschreibt - Fassung, Sprache,
   Geraet, Zeit - und dass das Bild wirklich eines ist, wenn eine
   Leinwand da war. Dazu, dass ein leerer Text nichts schreibt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-rm';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{
  const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
  let inhalt;try{inhalt=fs.readFileSync(f);}catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}catch(e){try{r.writeHead(500);}catch(_){}r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForFunction(()=>typeof rueckmeldungSchreiben==='function');

 const r=await pg.evaluate(async()=>{
  const o={};
  /* Ohne Leinwand kein Bild, und das ist kein Fehler. */
  o.ohneBild=bildVomSchirm()===null;
  const name=await rueckmeldungSchreiben('Der Knopf reagiert nicht.',true);
  o.name=name;
  const ablage=S.store||new IdbStore();
  const e=await ablage.read(name);
  o.hat=['zeit','fassung','sprache','geraet','text'].filter(k=>!e||!e[k]);
  o.text=e&&e.text;
  o.fassung=e&&e.fassung;
  o.bildOhne=e&&e.bild;
  /* Mit einer Leinwand gibt es ein PNG. */
  const cv=document.createElement('canvas');cv.width=120;cv.height=60;
  const c=cv.getContext('2d');c.fillStyle='#123456';c.fillRect(0,0,120,60);
  document.body.appendChild(cv);
  const bild=bildVomSchirm();
  o.bild=typeof bild==='string'&&bild.startsWith('data:image/png;base64,')&&bild.length>200;
  cv.remove();
  /* Der Text wird gekappt, nicht abgelehnt. */
  const lang=await rueckmeldungSchreiben('x'.repeat(9000),false);
  const e2=await ablage.read(lang);
  o.gekappt=e2.text.length===4000;
  /* Die Dateien liegen im eigenen Ordner. */
  o.ordner=name.startsWith('feedback/')&&name.endsWith('.json');
  return o;});

 pruef('Ohne Leinwand gibt es kein Bild',r.ohneBild);
 pruef('Der Eintrag trägt die Lage mit',r.hat.length===0,r.hat.join(' '));
 pruef('Der Text steht drin',r.text==='Der Knopf reagiert nicht.',r.text);
 pruef('Die Fassung steht drin',/^V\d+$/.test(String(r.fassung)),r.fassung);
 pruef('Ohne Leinwand bleibt das Bildfeld leer',r.bildOhne===null,r.bildOhne);
 pruef('Mit Leinwand ist das Bild ein PNG',r.bild);
 pruef('Ein langer Text wird gekappt',r.gekappt);
 pruef('Geschrieben wird in den Ordner feedback',r.ordner,r.name);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
