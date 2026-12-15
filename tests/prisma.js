/* Prisma, alle Kapitel.

   Geprüft wird, was jedes Kapitel tragen muss: jede Aufgabe hat eine
   Frage und eine Lösung, jede Zeichnung liegt vor, jede Ortsmarke liegt
   im Bild und trifft nicht die Marke daneben, das Verzeichnis stimmt mit
   den Dateien überein, und der Generator macht aus jedem Blatt lösbare
   Aufgaben. Dazu die Sprachregeln.

   Der Klartext der Kapitel liegt nicht im offenen Repository. Fehlt er,
   überspringt die Datei die Prüfung, statt sie vorzutäuschen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const W=path.join(__dirname,'..');
const D='/tmp/claude-0/prismaalle';
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
const ende=()=>{let s=0;for(const [a,n,x] of aus){if(a==='FAIL')s++;console.log(a+' '+n+(x?'  — '+x:''));}
 console.log(s?('FAIL '+s+' von '+aus.length):('OK alle '+aus.length));process.exit(s?1:0);};

const verz=JSON.parse(fs.readFileSync(path.join(W,'nt','kapitel.json'),'utf8'));
const klar=verz.kapitel.map(k=>path.join(W,'nt','kapitel-'+String(k.nummer).padStart(2,'0')+'.json'));
if(!klar.every(f=>fs.existsSync(f))){
 console.log('uebersprungen: der Klartext der Kapitel liegt nicht vor');
 process.exit(0);}

const kapitel=klar.map(f=>JSON.parse(fs.readFileSync(f,'utf8')));

/* ---------- 1 Das Verzeichnis ---------- */
let geheim=[],zahlFalsch=[],titelFalsch=[];
for(const e of verz.kapitel){
 const nr=String(e.nummer).padStart(2,'0');
 if(!fs.existsSync(path.join(W,'nt','kapitel-'+nr+'.enc')))geheim.push(e.nummer);
 const k=kapitel.find(x=>x.kapitel===e.nummer);
 if(!k)continue;
 const n=k.blaetter.reduce((a,b)=>a+b.items.length,0);
 if(n!==e.aufgaben)zahlFalsch.push(e.nummer+': '+n+' statt '+e.aufgaben);
 if(k.titel!==e.titel)titelFalsch.push(e.nummer);}
pruef('Jedes Kapitel liegt verschlüsselt vor',geheim.length===0,geheim.join(', '));
pruef('Das Verzeichnis zählt die Aufgaben richtig',zahlFalsch.length===0,zahlFalsch.join(' | '));
pruef('Die Titel stimmen überein',titelFalsch.length===0,titelFalsch.join(', '));
pruef('Die Kapitel sind aufsteigend geordnet',
 verz.kapitel.every((e,i)=>i===0||e.nummer>verz.kapitel[i-1].nummer));

/* ---------- 2 Aufbau und Inhalt ---------- */
const WWORT=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Worum|Weshalb|Wem|Wen|Wobei|Womit|Wodurch|Woraus|Wofür)\b/;
let fehlt=[],leer=[],wwort=[],scharf=[],anfuehr=[],doppelt=[];
const ids=new Set();
let aufgaben=0,blaetter=0;
for(const k of kapitel){
 pruef('Kapitel '+k.kapitel+' heisst '+k.titel,!!k.titel&&k.blaetter.length>=4,k.blaetter.length+' Blätter');
 blaetter+=k.blaetter.length;
 for(const bl of k.blaetter){
  /* Nicht jedes Blatt hat eine Zeichnung; verlangt wird sie nur dort,
     wo eine Aufgabe sie anzieht. */
  const p=path.join(W,'bilder',bl.bild+'.svg');
  if(bl.items.some(x=>x.image&&x.image.path)&&!fs.existsSync(p))fehlt.push(bl.bild);
  for(const it of bl.items){
   const q=(it.image||{}).path;
   if(q&&!fs.existsSync(path.join(W,q)))fehlt.push(q);}
  for(const it of bl.items){
   aufgaben++;
   if(ids.has(it.id))doppelt.push(it.id);
   ids.add(it.id);
   const txt=[it.prompt].concat(it.hints||[]).join(' ');
   if(/ß/.test(txt))scharf.push(it.id);
   if(/[„“]/.test(txt))anfuehr.push(it.id);
   for(const satz of String(it.prompt).split(/(?<=[.!?])\s+|\n/)){
    const s=satz.trim();
    if(WWORT.test(s)&&!/\?$/.test(s))wwort.push(it.id+': '+s);}
   if(!it.prompt)leer.push(it.id);
   if(it.type==='input'&&!it.answer)leer.push(it.id);
   if(it.type==='single'&&(it.options||[]).indexOf(it.correct)<0)leer.push(it.id);
   if(it.type==='single'&&new Set(it.options).size!==it.options.length)leer.push(it.id);
   if(it.type==='multi'&&!(it.correct||[]).every(v=>(it.options||[]).indexOf(v)>=0))leer.push(it.id);
   if(it.type==='spot'&&!it.begriff)leer.push(it.id);
   if(it.type==='order'&&(it.order||[]).length<3)leer.push(it.id);
   if(it.type==='order'&&new Set(it.order).size!==it.order.length)leer.push(it.id);
  }}}
pruef('Jede Zeichnung liegt vor',fehlt.length===0,fehlt.join(', '));
pruef('Jede Aufgabe hat Frage und Lösung',leer.length===0,leer.slice(0,5).join(', '));
pruef('Keine Kennung doppelt',doppelt.length===0,doppelt.slice(0,5).join(', '));
pruef('Kein Satz beginnt mit einem W-Wort',wwort.length===0,wwort.slice(0,3).join(' | '));
pruef('Kein scharfes s',scharf.length===0,scharf.join(', '));
pruef('Keine deutschen Anführungszeichen',anfuehr.length===0,anfuehr.join(', '));
pruef('Das Lehrmittel ist vollständig erfasst',kapitel.length>=20,kapitel.length+' Kapitel, '+blaetter+' Blätter, '+aufgaben+' Aufgaben');

/* ---------- 3 Die Ortsmarken ---------- */
let daneben=[],nah=[],falsch=[];
const seiten={};
const seite=(bild)=>{
 if(seiten[bild]!==undefined)return seiten[bild];
 let v=0.62;
 try{const t=fs.readFileSync(path.join(W,'bilder',bild+'.svg'),'utf8');
  const m=/viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(t);
  if(m)v=parseFloat(m[4])/parseFloat(m[3]);}catch(e){}
 return (seiten[bild]=v);};
for(const k of kapitel)for(const bl of k.blaetter){
 const orte=bl.items.filter(x=>x.type==='spot');
 const vh=seite(bl.bild);
 for(const o of orte){
  const {x,y,r}=o.spot;
  if(!(x>r&&x<1-r&&y>r&&y<1-r))daneben.push(o.id);}
 for(let i=0;i<orte.length;i++)for(let j=i+1;j<orte.length;j++){
  const a=orte[i].spot,b=orte[j].spot;
  /* Gemessen wird in Bildbreiten, wie es die App tut. */
  const d=Math.hypot(a.x-b.x,(a.y-b.y)*vh);
  /* Eng heisst: die Kreise beruehren sich. Falsch ist erst, wenn die
     Mitte der einen Marke in der anderen liegt: dann beantwortet
     derselbe Tipp zwei verschiedene Fragen. */
  if(d<Math.max(a.r,b.r))falsch.push(orte[i].id+'/'+orte[j].id+' '+d.toFixed(3));
  else if(d<a.r+b.r)nah.push(orte[i].id+'/'+orte[j].id+' '+d.toFixed(3));}}
pruef('Jede Ortsmarke liegt im Bild',daneben.length===0,daneben.join(', '));
pruef('Keine Ortsmarke liegt in einer anderen',falsch.length===0,falsch.slice(0,5).join(' | '));
if(nah.length)console.log('     eng beieinander: '+nah.join(' | '));

/* ---------- 4 Der Generator ---------- */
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
  const soll=kaps.reduce((s,k)=>s+k.blaetter.length,0);
  const zahl=ntAnmelden(kaps);
  p('Alle Kapitel melden ihre Blätter an',zahl===soll,zahl+' von '+soll);
  let leer=0,ohneBild=0,arten={};
  for(const tp of NTT){
   for(let k=0;k<6;k++){
    let it=null;try{it=tp.g(2,{});}catch(e){leer++;continue;}
    if(!it||!it.prompt){leer++;continue;}
    arten[it.type]=(arten[it.type]||0)+1;
    if(it.image&&!/^bilder\//.test(it.image.path))ohneBild++;
    if(it.type==='input'&&!it.answer)leer++;
    if(it.type==='single'&&!(it.options||[]).length)leer++;
    if(it.type==='multi'&&!(it.correct||[]).length)leer++;
    if(it.type==='order'&&!(it.order||[]).length)leer++;
    if(!(it.steps||[]).length)leer++;}}
  p('Jede gezogene Aufgabe ist vollständig',leer===0,leer);
  p('Jede Zeichnung liegt im Bilderordner',ohneBild===0,ohneBild);
  p('Alle fünf Aufgabenarten kommen vor',
    ['input','single','spot','order','multi'].every(x=>arten[x]>0),JSON.stringify(arten));
  p('Das Spiel kennt alle Themen',NT_GAME.gen.topics.length===soll,
    NT_GAME.gen.topics.length+' von '+soll);
  return a;},kapitel);
 for(const [ok,n,x] of r)pruef(n,ok,x);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 ende();
})();
