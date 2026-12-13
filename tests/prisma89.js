/* Prisma, Kapitel 8 und 9.

   Geprüft wird, was die beiden Kapitel tragen müssen: jede Aufgabe hat
   eine Frage und eine Lösung, jede Zeichnung liegt vor, jede Ortsmarke
   liegt im Bild und trifft nicht die Marke daneben, und der Generator
   macht aus jedem Blatt lösbare Aufgaben. Dazu die Sprachregeln.

   Der Klartext der Kapitel liegt nicht im offenen Repository. Fehlt er,
   überspringt die Datei die Prüfung, statt sie vorzutäuschen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const W=path.join(__dirname,'..');
const D='/tmp/claude-0/prismatest';
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
const ende=()=>{let s=0;for(const [a,n,x] of aus){if(a==='FAIL')s++;console.log(a+' '+n+(x?'  — '+x:''));}
 console.log(s?('FAIL '+s+' von '+aus.length):('OK alle '+aus.length));process.exit(s?1:0);};

const dateien=[8,9].map(n=>path.join(W,'nt','kapitel-0'+n+'.json'));
if(!dateien.every(f=>fs.existsSync(f))){
 console.log('uebersprungen: der Klartext der Kapitel liegt nicht vor');
 process.exit(0);}

const kapitel=dateien.map(f=>JSON.parse(fs.readFileSync(f,'utf8')));

/* ---------- 1 Aufbau und Inhalt ---------- */
const WWORT=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Worum|Weshalb|Wem|Wen|Wobei|Womit|Wodurch|Woraus|Wofür)\b/;
let fehlt=[],leer=[],wwort=[],scharf=[],anfuehr=[],doppelt=[];
const ids=new Set();
for(const k of kapitel){
 pruef('Kapitel '+k.kapitel+' heisst '+k.titel,!!k.titel&&k.blaetter.length>=5,k.blaetter.length+' Blätter');
 for(const bl of k.blaetter){
  const p=path.join(W,'bilder',bl.bild+'.svg');
  if(!fs.existsSync(p))fehlt.push(bl.bild);
  for(const it of bl.items){
   if(ids.has(it.id))doppelt.push(it.id);
   ids.add(it.id);
   const txt=[it.prompt].concat(it.hints||[]).join(' ');
   if(/ß/.test(txt))scharf.push(it.id);
   if(/[„“]/.test(txt))anfuehr.push(it.id);
   for(const satz of String(it.prompt).split(/\n/)){
    const s=satz.trim();
    if(WWORT.test(s)&&!/\?$/.test(s))wwort.push(it.id+': '+s);}
   if(!it.prompt)leer.push(it.id);
   if(it.type==='input'&&!it.answer)leer.push(it.id);
   if(it.type==='single'&&(it.options||[]).indexOf(it.correct)<0)leer.push(it.id);
   if(it.type==='spot'&&!it.begriff)leer.push(it.id);
   if(it.type==='order'&&(it.order||[]).length<3)leer.push(it.id);
  }}}
pruef('Jede Zeichnung liegt vor',fehlt.length===0,fehlt.join(', '));
pruef('Jede Aufgabe hat Frage und Lösung',leer.length===0,leer.join(', '));
pruef('Keine Kennung doppelt',doppelt.length===0,doppelt.join(', '));
pruef('Kein Satz beginnt mit einem W-Wort',wwort.length===0,wwort.slice(0,3).join(' | '));
pruef('Kein scharfes s',scharf.length===0,scharf.join(', '));
pruef('Keine deutschen Anführungszeichen',anfuehr.length===0,anfuehr.join(', '));

/* ---------- 2 Die Ortsmarken ---------- */
let daneben=[],nah=[];
for(const k of kapitel)for(const bl of k.blaetter){
 const orte=bl.items.filter(x=>x.type==='spot');
 for(const o of orte){
  const {x,y,r}=o.spot;
  if(!(x>r&&x<1-r&&y>r&&y<1-r))daneben.push(o.id);}
 for(let i=0;i<orte.length;i++)for(let j=i+1;j<orte.length;j++){
  const a=orte[i].spot,b=orte[j].spot;
  /* Das Bild ist breiter als hoch; gemessen wird in Bildbreiten. */
  const d=Math.hypot(a.x-b.x,(a.y-b.y)*0.62);
  if(d<a.r+b.r)nah.push(orte[i].begriff+'/'+orte[j].begriff+' '+d.toFixed(3));}}
pruef('Jede Ortsmarke liegt im Bild',daneben.length===0,daneben.join(', '));
pruef('Keine zwei Ortsmarken überschneiden sich',nah.length===0,nah.join(' | '));

/* ---------- 3 Der Generator ---------- */
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:900,height:1000}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof ntAnmelden==='function');

 const r=await pg.evaluate(kaps=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  S.lang='de';
  const zahl=ntAnmelden(kaps);
  p('Die beiden Kapitel melden ihre Blätter an',zahl===11,zahl);
  const neu=NTT.filter(t=>/^nt[89]-/.test(t.id));
  p('Jedes Blatt wird ein Thema',neu.length===11,neu.length);
  let leer=0,ohneBild=0,arten={};
  for(const tp of neu){
   for(let k=0;k<12;k++){
    let it=null;try{it=tp.g(2,{});}catch(e){leer++;continue;}
    if(!it||!it.prompt){leer++;continue;}
    arten[it.type]=(arten[it.type]||0)+1;
    if(!it.image||!/^bilder\//.test(it.image.path))ohneBild++;
    if(it.type==='input'&&!it.answer)leer++;
    if(it.type==='single'&&!(it.options||[]).length)leer++;
    if(it.type==='order'&&!(it.order||[]).length)leer++;
    if(!(it.steps||[]).length)leer++;}}
  p('Jede gezogene Aufgabe ist vollständig',leer===0,leer);
  p('Jede Aufgabe trägt ihre Zeichnung',ohneBild===0,ohneBild);
  p('Alle vier Aufgabenarten kommen vor',
    ['input','single','spot','order'].every(x=>arten[x]>0),JSON.stringify(arten));
  p('Das Spiel kennt die neuen Themen',
    NT_GAME.gen.topics.filter(x=>/^nt[89]-/.test(x)).length===11,
    NT_GAME.gen.topics.length+' Themen im ganzen Spiel');
  return a;},kapitel);
 for(const [ok,n,x] of r)pruef(n,ok,x);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 ende();
})();
