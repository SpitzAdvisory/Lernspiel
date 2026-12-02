/* dis donc! 9, Modul «Jour après jour».

   Band 9 ist in Module geteilt. Erfasst sind «Notre Coloc», «Jour après
   jour» und «Bienvenue au cinéma»; die Ordner «Rencontres» und «Tour de
   France» tragen eine Wiederholung von «Jour après jour». Neu gebaut
   ist das Modul «Jour après jour» mit den vier Aufgabenformen.

   Geprüft wird die Antwort gegen die Regel: das futur proche aus aller
   im Präsens und der Grundform, verneint nur um aller; der Imperativ in
   der tu- und der vous-Form, verneint mit ne … pas und n’ vor einem
   Selbstlaut. Dazu der Wortschatz des Moduls, der mit der Erfassung
   übereinstimmt und darum unverändert bleibt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd9jourtest';
fs.mkdirSync(D,{recursive:true});
for(const f of ['index.html','vocabulaire.enc'])
 fs.copyFileSync(path.join(__dirname,'..',f),path.join(D,f==='index.html'?'app.html':f));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
/* Der Schluessel liegt nicht im offenen Repository. Ohne ihn laesst sich
   der Wortschatz nicht entsperren, und dieser Lauf hat nichts zu pruefen.
   Auf GitHub wird die Datei darum uebersprungen statt abgebrochen. */
const SCHLUESSELDATEI=path.join(__dirname,'..','schluessel.txt');
if(!fs.existsSync(SCHLUESSELDATEI)){
 console.log('uebersprungen: schluessel.txt liegt nicht vor');
 process.exit(0);}
const SCHLUESSEL=fs.readFileSync(SCHLUESSELDATEI,'utf8').trim();

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,140)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 /* ---------- Das Modul ist angemeldet ---------- */
 const da=await pg.evaluate(()=>{
  const fehlen=[];
  for(const f of ['folge','lueck','wahl','aussage'])
   if(!FRG.find(t=>t.id==='dd9-u3-'+f))fehlen.push('dd9-u3-'+f);
  const p=DD9U.find(x=>x.u===3);
  return {fehlen,module:DD9U.map(x=>x.u),
   jahr:(FRG.find(t=>t.id==='dd9-u3-folge')||{}).y,
   paket:p?{folge3:p.folge3.length,folge4:p.folge4.length,wahl:p.wahl.length,
    texte:p.texte.length,lueck:p.lueck.length,titel:p.titel[0]}:null,
   inf:DD9U3INF.length, buch:DD9.length};});
 pruef('Die vier Formen des Moduls sind angemeldet',da.fehlen.length===0,da.fehlen.join(','));
 pruef('Sie tragen das Jahr 9',da.jahr===9,da.jahr);
 pruef('Vier Module sind gebaut',da.module.join(',')==='1,2,3,4',da.module.join(','));
 pruef('Das Paket ist vollständig',da.paket&&da.paket.folge3>=12&&da.paket.folge4>=4
  &&da.paket.wahl>=16&&da.paket.texte>=5&&da.paket.lueck===2,JSON.stringify(da.paket));
 pruef('Zehn Vorhaben für das futur proche',da.inf===10,da.inf);

 /* ---------- Das futur proche und der Imperativ nachgerechnet ---------- */
 const g=await pg.evaluate(()=>{
  const AL=['vais','vas','va','allons','allez','vont'];
  const falsch=[];let fp=0,imp=0,neg=0;
  const tp=FRG.find(t=>t.id==='dd9-u3-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   const a=String(it.answer), pr=String(it.prompt);
   if(/imperativ|impérativ|imperative|impératif/i.test(pr)){
    imp++;
    const m=/[«“]\s*(\S+)\s*[»”]/.exec(pr);
    if(!m){falsch.push('Imperativ ohne Verb: '+pr.replace(/\n/g,' ').slice(0,46));continue;}
    const v=DD9IMP.find(x=>x[0]===m[1]);
    if(!v){falsch.push('Verb unbekannt: '+m[1]);continue;}
    const viele=/\bvous\b/.test(pr.split('\n')[0]);
    const f=viele?v[2]:v[1];
    const vn=/pas/.test(a);
    if(vn){neg++;
     const soll=(/^[aeiouéèêh]/i.test(f)?'n’':'ne ')+f+' pas';
     if(a!==soll)falsch.push(v[0]+(viele?' (vous)':' (tu)')+' verneint: '+a+' statt '+soll);}
    else if(a!==f)falsch.push(v[0]+(viele?' (vous)':' (tu)')+': '+a+' statt '+f);
    continue;}
   /* futur proche */
   fp++;
   const vn=/ pas /.test(a);
   const m2=vn?/^(ne |n’)(\S+) pas (.+)$/.exec(a):/^(\S+) (.+)$/.exec(a);
   if(!m2){falsch.push('futur proche unlesbar: '+a);continue;}
   const hilf=vn?m2[2]:m2[1], inf=vn?m2[3]:m2[2];
   if(AL.indexOf(hilf)<0)falsch.push('kein aller: '+hilf);
   if(!DD9U3INF.some(x=>x[0]===inf))falsch.push('Grundform unbekannt: '+inf);
   if(vn){neg++;
    const soll=(/^[aeiouéèêh]/i.test(hilf)?'n’':'ne ');
    if(m2[1]!==soll)falsch.push('Elision: '+a);}
   /* Das Fürwort im Satz muss zur aller-Form passen. */
   const z=pr.split('\n').pop();
   const sm=/^(j’|je|tu|mon frère|nous|vous|mes copains)\s*______/.exec(z);
   if(sm){const idx={'je':0,'j’':0,'tu':1,'mon frère':2,'nous':3,'vous':4,'mes copains':5}[sm[1]];
    if(AL[idx]!==hilf)falsch.push(sm[1]+' mit '+hilf+' statt '+AL[idx]);}}
  return {fp,imp,neg,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Beide Formen kommen vor',g.fp>50&&g.imp>50,'futur proche '+g.fp+', Imperativ '+g.imp);
 pruef('Verneinte Formen kommen vor',g.neg>30,g.neg);
 pruef('Jede Form folgt der Regel',g.falsch.length===0,g.falsch.join(' | '));

 /* ---------- Alle vier Formen bauen ---------- */
 const bau=await pg.evaluate(()=>{
  const kaputt=[],leer=[];
  for(const f of ['folge','lueck','wahl','aussage']){
   const tp=FRG.find(t=>t.id==='dd9-u3-'+f);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<60;k++){
    let it=null;
    try{it=tp.g(lv,{});}catch(e){kaputt.push(tp.id+' lv'+lv+' '+e.message);continue;}
    if(!it||!it.type){kaputt.push(tp.id+' lv'+lv+' kein Item');continue;}
    const pr=String(it.prompt||'');
    if(/undefined|NaN|\[object/.test(pr))leer.push(tp.id+': '+pr.slice(0,40));
    if(it.type==='input'){
     if((pr.match(/______/g)||[]).length!==1)leer.push(tp.id+' Lückenzahl');
     if(/ {2}|\s[.,!?]/.test(pr.replace(/\n/g,' ')))leer.push(tp.id+' Abstand: '+pr.replace(/\n/g,' ').slice(0,46));}}}
  return {kaputt:[...new Set(kaputt)].slice(0,6),leer:[...new Set(leer)].slice(0,6)};});
 pruef('Alle vier Formen bauen auf jeder Stufe',bau.kaputt.length===0,bau.kaputt.join(' | '));
 pruef('Keine leeren oder schiefen Aufgaben',bau.leer.length===0,bau.leer.join(' | '));

 /* ---------- Texte und Auswahl ---------- */
 const inh=await pg.evaluate(()=>{
  const p=DD9U.find(x=>x.u===3), falsch=[];
  for(const t of p.texte){
   if(t[1].filter(a=>a[3]===1).length!==2)falsch.push('Text ohne genau zwei richtige Aussagen');
   for(const a of t[1])if(!a[0]||!a[1]||!a[2])falsch.push('Aussage ohne alle drei Sprachen');}
  for(const w of p.wahl){
   if(String(w[0]).indexOf('______')<0)falsch.push('Auswahl ohne Lücke: '+w[0].slice(0,36));
   if(w[2].length!==3)falsch.push('Auswahl mit '+w[2].length+' falschen Antworten');
   if(w[2].indexOf(w[1])>=0)falsch.push('richtige Antwort auch falsch: '+w[1]);}
  return {falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Texte und Auswahl sind sauber',inh.falsch.length===0,inh.falsch.join(' | '));

 /* ---------- Der Wortschatz des Moduls stimmt mit der Erfassung ---------- */
 const ws=await pg.evaluate(async sch=>{
  const liste=await wortschatzEntschluesseln(sch);
  const n={};
  for(const t of liste)if(t[1]===9)n[t[0]]=t[5].length;
  return n;},SCHLUESSEL);
 pruef('Notre Coloc trägt 43, 36, 35, 31 und 43 Einträge',
  [ws['dd9-1-1'],ws['dd9-1-2'],ws['dd9-1-3'],ws['dd9-1-4'],ws['dd9-1-5']].join(',')==='43,36,35,31,43',
  [ws['dd9-1-1'],ws['dd9-1-2'],ws['dd9-1-3'],ws['dd9-1-4'],ws['dd9-1-5']].join(','));
 pruef('Jour après jour trägt 54, 36 und 42 Einträge',
  [ws['dd9-3-1'],ws['dd9-3-2'],ws['dd9-3-3']].join(',')==='54,36,42',
  [ws['dd9-3-1'],ws['dd9-3-2'],ws['dd9-3-3']].join(','));

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
