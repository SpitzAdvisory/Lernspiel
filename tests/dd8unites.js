/* dis donc! 8: die sechs Unités mit ihren vier Aufgabenformen.

   Band 8 trug bisher nur die Unité 1. Die Erfassung vom 1.12.2026 gibt
   alle sechs her: 18 Kartensets mit 547 Einträgen und 257 Übungsserien.
   Die Unités 2 bis 6 sind neu gebaut, mit der Grammatik, die der Verlag
   selbst nennt: Komparativ und direktes Objektpronomen (2),
   Demonstrativ und Teilungsartikel (3), qui und que samt Ordnungszahlen
   (4), Objektpronomen und passé composé der rückbezüglichen Verben (5),
   Imparfait (6).

   Geprüft wird die Antwort gegen die Regel, nicht die Erscheinung einer
   Aufgabe: das Imparfait aus Stamm und Endung, die Angleichung des
   Partizips, lui und leur nur mit à, le und la vor einem Vokal zu l’,
   und dass jede Lücke einen Satz mit genau einer Lücke trägt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd8unitest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,140)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 /* ---------- Die sechs Unités sind da ---------- */
 const da=await pg.evaluate(()=>{
  const fehlen=[],leer=[];
  for(let u=1;u<=6;u++)for(const f of ['folge','lueck','wahl','aussage']){
   const tp=FRG.find(t=>t.id==='dd8-u'+u+'-'+f);
   if(!tp)fehlen.push('dd8-u'+u+'-'+f);
   else if(tp.y!==8)leer.push(tp.id+' Jahr '+tp.y);}
  const p=DD8U.map(x=>({u:x.u,titel:x.titel[0],folge3:x.folge3.length,folge4:x.folge4.length,
   wahl:x.wahl.length,texte:x.texte.length,lueck:x.lueck.length}));
  return {fehlen,leer,pakete:p,buch:DD8.length};});
 pruef('Alle sechs Unités tragen die vier Formen',da.fehlen.length===0,da.fehlen.join(','));
 pruef('Alle tragen das Jahr 8',da.leer.length===0,da.leer.join(','));
 pruef('Sechs Pakete sind angemeldet',da.pakete.length===6,da.pakete.map(x=>x.u).join(','));
 const mager=da.pakete.filter(x=>x.folge3<12||x.folge4<4||x.wahl<16||x.texte<5||x.lueck<2);
 pruef('Jedes Paket ist vollständig gefüllt',mager.length===0,
  JSON.stringify(mager.map(x=>'U'+x.u)));

 /* ---------- Jede Form baut auf jeder Stufe ---------- */
 const bau=await pg.evaluate(()=>{
  const kaputt=[],leer=[];
  for(let u=1;u<=6;u++)for(const f of ['folge','lueck','wahl','aussage']){
   const tp=FRG.find(t=>t.id==='dd8-u'+u+'-'+f);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<60;k++){
    let it=null;
    try{it=tp.g(lv,{});}catch(e){kaputt.push(tp.id+' lv'+lv+' '+e.message);continue;}
    if(!it||!it.type){kaputt.push(tp.id+' lv'+lv+' kein Item');continue;}
    const pr=String(it.prompt||'');
    if(!pr.trim())leer.push(tp.id+' ohne Frage');
    if(/undefined|NaN|\[object/.test(pr))leer.push(tp.id+': '+pr.slice(0,40));
    if(it.type==='input'){
     const n=(pr.match(/______/g)||[]).length;
     if(n!==1)leer.push(tp.id+' mit '+n+' Lücken');
     if(!it.answer)leer.push(tp.id+' ohne Antwort');
     if(/ {2}|\s[.,!?]/.test(pr.replace(/\n/g,' ')))leer.push(tp.id+' Abstand: '+pr.replace(/\n/g,' ').slice(0,46));}
    if(it.type==='single'&&new Set(it.options).size!==it.options.length)
     leer.push(tp.id+' doppelte Antwort');}}
  return {kaputt:[...new Set(kaputt)].slice(0,6),leer:[...new Set(leer)].slice(0,6)};});
 pruef('Alle 24 Formen bauen auf jeder Stufe',bau.kaputt.length===0,bau.kaputt.join(' | '));
 pruef('Jede Aufgabe trägt Frage, Lücke und Antwort',bau.leer.length===0,bau.leer.join(' | '));

 /* ---------- Unité 6: das Imparfait nachgerechnet ---------- */
 const imp=await pg.evaluate(()=>{
  const falsch=[];let n=0;
  const END=['ais','ais','ait','ions','iez','aient'];
  if(DD8U6END.join(',')!==END.join(','))falsch.push('Endungen: '+DD8U6END.join(','));
  for(const v of DD8U6V){
   if(v.length!==4)falsch.push('Eintrag unvollständig: '+v[0]);
   /* Der Stamm traegt die Endung noch nicht. «fais» von faire ist ein
      Stamm, «faisais» waere schon die fertige Form. */
   if(/(ais|ait|ions|iez|aient)$/.test(v[1])&&v[1].length>4)
    falsch.push('Stamm enthält die Endung: '+v[1]);}
  const tp=FRG.find(t=>t.id==='dd8-u6-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});n++;
   const a=String(it.answer);
   const v=DD8U6V.filter(x=>a.indexOf(x[1])===0).sort((x,y)=>y[1].length-x[1].length)[0];
   if(!v){falsch.push('Stamm unbekannt: '+a);continue;}
   const end=a.slice(v[1].length);
   if(END.indexOf(end)<0)falsch.push(a+': Endung «'+end+'» ist keine Imparfait-Endung');
   /* Das Fürwort im Satz muss zur Endung passen. */
   const m=/(j’|je|tu|mon frère|mes copains|nous|vous)\s*______/.exec(String(it.prompt).replace(/\n/g,' '))
        ||/Autrefois, (\S+( \S+)?) ______/.exec(String(it.prompt).replace(/\n/g,' '));
   if(m){const soll={'je':0,'j’':0,'tu':1,'mon frère':2,'il':2,'elle':2,'nous':3,'vous':4,
     'mes copains':5,'ils':5,'elles':5}[m[1]];
    if(soll!==undefined&&END[soll]!==end)
     falsch.push(m[1]+' mit -'+end+' statt -'+END[soll]);}}
  return {n,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Das Imparfait baut 600 Aufgaben',imp.n===600,imp.n);
 pruef('Stamm und Endung stimmen bei jeder Person',imp.falsch.length===0,imp.falsch.join(' | '));

 /* ---------- Unité 5: die Objektpronomen ---------- */
 const obj=await pg.evaluate(()=>{
  const falsch=[];let ind=0,dir=0,pc=0;
  for(const o of DD8U5IND){
   if(!/^(à|aux)/.test(o[0]))falsch.push('indirekt ohne à: '+o[0]);
   const mehr=/^(aux|à mes)/.test(o[0]);
   if(o[1]!==(mehr?'leur':'lui'))falsch.push(o[0]+': '+o[1]);}
  for(const o of DD8U5DIR){
   if(/^(à|aux)/.test(o[0]))falsch.push('direkt mit à: '+o[0]);
   if(['le','la','les'].indexOf(o[1])<0)falsch.push(o[0]+': Geschlecht '+o[1]);}
  const tp=FRG.find(t=>t.id==='dd8-u5-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   const a=String(it.answer), pr=String(it.prompt).replace(/\n/g,' ');
   if(/passé composé/i.test(pr)){pc++;
    if(!/(me suis|t’es|s’est|nous sommes|vous êtes|se sont)/.test(a))
     falsch.push('passé composé ohne être: '+a);
    continue;}
   const m=/[«“]\s*(.+?)\s*[»”]/.exec(pr);
   if(!m){falsch.push('Auftrag ohne Gegenstand: '+pr.slice(0,46));continue;}
   const q=m[1];
   const io=DD8U5IND.find(x=>x[0]===q);
   if(io){ind++;
    if(a!==io[1])falsch.push(q+': '+a+' statt '+io[1]);
    continue;}
   const dd=DD8U5DIR.find(x=>x[0]===q);
   if(!dd){falsch.push('Gegenstand unbekannt: '+q);continue;}
   dir++;
   const verb=a.replace(/^(les|le|la|l’)\s*/,'');
   const vokal=/^[aeiouéèêh]/i.test(verb);
   const soll=(dd[1]==='les')?'les '+verb:(vokal?'l’'+verb:dd[1]+' '+verb);
   if(a!==soll)falsch.push(q+' + '+verb+': '+a+' statt '+soll);}
  return {ind,dir,pc,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Beide Pronomen und das passé composé kommen vor',obj.ind>50&&obj.dir>50&&obj.pc>50,
  'indirekt '+obj.ind+', direkt '+obj.dir+', passé composé '+obj.pc);
 pruef('lui und leur nur mit à, le und la vor Vokal zu l’',obj.falsch.length===0,obj.falsch.join(' | '));

 /* ---------- Unité 2: der Komparativ ---------- */
 const komp=await pg.evaluate(()=>{
  const falsch=[];let v=0;
  for(const a of DD8U2ADJ)if(a.length!==4)falsch.push('Adjektiv unvollständig: '+a[0]);
  const tp=FRG.find(t=>t.id==='dd8-u2-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   const a=String(it.answer), pr=String(it.prompt).replace(/\n/g,' ');
   if(!/ que$/.test(a))continue;
   v++;
   const m=/^(plus|moins|aussi) (.+) que$/.exec(a);
   if(!m){falsch.push('Vergleich unlesbar: '+a);continue;}
   const form=m[2];
   const adj=DD8U2ADJ.find(x=>x[0]===form||x[1]===form||x[0]+'s'===form||x[1]+'s'===form);
   if(!adj){falsch.push('Adjektivform unbekannt: '+form);continue;}
   /* Die Form muss zum Nomen im Satz passen. */
   const zeile=String(it.prompt).split('\n').pop();
   const n=/^(.+?) (est|sont) ______/.exec(zeile);
   if(!n){falsch.push('Satz unlesbar: '+pr.slice(0,46));continue;}
   const nomen=n[1].toLowerCase();
   const o=DD8U2OBJ.find(x=>x[0]===nomen);
   if(!o){falsch.push('Nomen unbekannt: '+nomen);continue;}
   const mehr=o[1]==='les';
   if(mehr&&n[2]!=='sont')falsch.push('Mehrzahl mit est: '+pr.slice(0,40));
   if(!mehr&&n[2]!=='est')falsch.push('Einzahl mit sont: '+pr.slice(0,40));
   if(mehr&&!/s$/.test(form))falsch.push(nomen+' (Mehrzahl) mit '+form);}
  return {v,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Der Komparativ kommt vor',komp.v>50,komp.v);
 pruef('Die Adjektivform folgt dem Nomen',komp.falsch.length===0,komp.falsch.join(' | '));

 /* ---------- Die Texte: genau zwei Aussagen treffen zu ---------- */
 const txt=await pg.evaluate(()=>{
  const falsch=[];let n=0;
  for(const p of DD8U)for(const t of p.texte){
   n++;
   if(t[1].length!==4)falsch.push('U'+p.u+': '+t[1].length+' Aussagen');
   const wahr=t[1].filter(a=>a[3]===1).length;
   if(wahr!==2)falsch.push('U'+p.u+': '+wahr+' wahre Aussagen');
   for(const a of t[1])if(a.length!==4||!a[0]||!a[1]||!a[2])
    falsch.push('U'+p.u+': Aussage ohne alle drei Sprachen');
   if(t[0].length<60)falsch.push('U'+p.u+': Text zu kurz');}
  return {n,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Alle Texte tragen genau zwei richtige Aussagen',txt.falsch.length===0,txt.falsch.join(' | '));
 pruef('Sechs Unités bringen 31 Texte',txt.n===31,txt.n);

 /* ---------- Die Auswahl: die richtige Antwort steht nicht doppelt ---------- */
 const wahl=await pg.evaluate(()=>{
  const falsch=[];let n=0;
  for(const p of DD8U)for(const w of p.wahl){
   n++;
   if(w.length!==3)falsch.push('U'+p.u+': Eintrag unvollständig');
   if(String(w[0]).indexOf('______')<0)falsch.push('U'+p.u+': ohne Lücke — '+w[0].slice(0,40));
   if(w[2].length!==3)falsch.push('U'+p.u+': '+w[2].length+' falsche Antworten');
   if(w[2].indexOf(w[1])>=0)falsch.push('U'+p.u+': richtige Antwort auch falsch — '+w[1]);
   if(new Set(w[2]).size!==w[2].length)falsch.push('U'+p.u+': doppelte falsche Antwort');}
  return {n,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Alle Auswahlaufgaben sind sauber',wahl.falsch.length===0,wahl.falsch.join(' | '));
 pruef('Sechs Unités bringen 96 Auswahlaufgaben',wahl.n===96,wahl.n);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
