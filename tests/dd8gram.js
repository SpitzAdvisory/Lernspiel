/* dis donc! 8: die vier Grammatikthemen aus der Erfassung vom 1.12.2026.

   Die Unités nennen ihre Grammatik selbst. Gebaut wurde, was der App
   fehlte: der Demonstrativbegleiter und der Teilungsartikel (Unité 3),
   qui und que (Unité 4) und das passé composé der rückbezüglichen
   Verben (Unité 5).

   Geprüft wird nicht, dass eine Aufgabe erscheint, sondern dass die
   angezeigte Antwort der Regel folgt: ce/cet/cette/ces nach Geschlecht,
   Zahl und erstem Laut; du/de la/de l’/des ebenso, und nach einem
   Mengenwort nur de; qui vor dem Verb, que vor einem neuen
   Satzgegenstand; être als Hilfsverb und Angleichung an den
   Satzgegenstand, die bei einem eigenen Objekt wegfällt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd8gramtest';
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

 /* ---------- Die vier Themen sind angemeldet ---------- */
 const da=await pg.evaluate(()=>{
  const ids=['dd8-dem','dd8-teil','dd8-rel','dd8-pcpr'];
  return {fehlen:ids.filter(i=>!FRG.find(t=>t.id===i)),
   jahre:ids.map(i=>(FRG.find(t=>t.id===i)||{}).y).join(','),
   imBuch:ids.filter(i=>DD8.indexOf(i)<0),
   buch:DD8.length,
   tafeln:{dem:DD8DEM.length,teil:DD8TEIL.length,menge:DD8MENGE.length,
           rel:DD8REL.length,prv:DD8PRV.length,pers:DD8PRS.length}};});
 pruef('Alle vier Themen sind angemeldet',da.fehlen.length===0,da.fehlen.join(','));
 pruef('Alle vier tragen das Jahr 8',da.jahre==='8,8,8,8',da.jahre);
 pruef('Alle vier stehen im Buch von Band 8',da.imBuch.length===0,da.imBuch.join(','));
 pruef('Die Tafeln sind gefüllt',
  da.tafeln.dem===21&&da.tafeln.teil===20&&da.tafeln.menge===5&&da.tafeln.rel===10
  &&da.tafeln.prv===12&&da.tafeln.pers===8,JSON.stringify(da.tafeln));

 /* ---------- Demonstrativbegleiter: jede Form gegen die Regel ---------- */
 const dem=await pg.evaluate(()=>{
  const REGEL={m:'ce',mv:'cet',f:'cette',p:'ces'};
  const falsch=[];let n=0;const arten={};
  for(const x of DD8DEM){
   if(x.length!==4)falsch.push('Eintrag unvollständig: '+x[0]);
   if(!REGEL[x[1]])falsch.push(x[0]+': Gruppe '+x[1]+' unbekannt');}
  /* cet nur vor Selbstlaut, ce nur vor Mitlaut */
  for(const x of DD8DEM){
   const vokal=/^[aeiouéèêh]/i.test(x[0]);
   if(x[1]==='mv'&&!vokal)falsch.push(x[0]+' als mv, beginnt aber mit Mitlaut');
   if(x[1]==='m'&&vokal)falsch.push(x[0]+' als m, beginnt aber mit Selbstlaut');
   if(x[1]==='p'&&!/s$|x$/.test(x[0]))falsch.push(x[0]+' als Mehrzahl ohne s oder x');}
  const tp=FRG.find(t=>t.id==='dd8-dem');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   n++;arten[it.type]=(arten[it.type]||0)+1;
   const antwort=it.type==='single'?it.options[it.correct[0]]:it.answer;
   const teile=String(antwort).split(' ');
   if(it.type==='single'&&/Bei welchem Nomen|With which noun|Avec quel nom/.test(it.prompt)){
    /* Gefragt ist das Nomen zur angezeigten Form. */
    const m=/[«“]\s*(ce|cet|cette|ces)\s*[»”]/.exec(String(it.prompt));
    const o=DD8DEM.find(x=>x[0]===antwort);
    if(!o)falsch.push('Antwort kein Nomen: '+antwort);
    else if(m&&REGEL[o[1]]!==m[1])falsch.push(antwort+' passt nicht zu '+m[1]);
    if(m)for(const q of it.options){const y=DD8DEM.find(z=>z[0]===q);
     if(y&&y!==o&&REGEL[y[1]]===m[1])falsch.push('zweite richtige Antwort: '+q);}
    continue;}
   /* Sonst: Form + Nomen */
   const nomen=teile.slice(1).join(' ');
   const o=DD8DEM.find(x=>x[0]===nomen)||DD8DEM.find(x=>String(it.prompt).indexOf(' '+x[0]+' ')>=0);
   if(!o){falsch.push('Nomen nicht gefunden: '+antwort);continue;}
   const soll=it.type==='single'?REGEL[o[1]]+' '+o[0]:REGEL[o[1]];
   if(it.type==='single'&&antwort!==soll)falsch.push('Auswahl '+o[0]+': '+antwort+' statt '+soll);
   if(it.type==='input'&&antwort!==REGEL[o[1]]+' '+o[0])
    falsch.push('Lücke '+o[0]+': '+antwort+' statt '+REGEL[o[1]]+' '+o[0]);
   if(it.type==='single')for(const q of it.options)
    if(!/^(ce|cet|cette|ces) /.test(q))falsch.push('fremde Antwort: '+q);}
  return {n,arten,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Der Demonstrativbegleiter baut 600 Aufgaben',dem.n===600,dem.n);
 pruef('Jede Form folgt der Regel',dem.falsch.length===0,dem.falsch.join(' | '));

 /* ---------- Teilungsartikel ---------- */
 const teil=await pg.evaluate(()=>{
  const REGEL={m:'du',f:'de la',mv:'de l’',fv:'de l’',p:'des'};
  const falsch=[];let n=0;const arten={};
  for(const x of DD8TEIL){
   if(!REGEL[x[1]])falsch.push(x[0]+': Gruppe '+x[1]+' unbekannt');
   const vokal=/^[aeiouéèêh]/i.test(x[0]);
   if((x[1]==='mv'||x[1]==='fv')&&!vokal)falsch.push(x[0]+' als Vokalwort, beginnt aber mit Mitlaut');
   if((x[1]==='m'||x[1]==='f')&&vokal)falsch.push(x[0]+' ohne v, beginnt aber mit Selbstlaut');}
  for(const m of DD8MENGE)if(!/ de$/.test(m[0]))falsch.push('Mengenwort ohne de: '+m[0]);
  const tp=FRG.find(t=>t.id==='dd8-teil');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   n++;arten[it.type]=(arten[it.type]||0)+1;
   const antwort=String(it.type==='single'?it.options[it.correct[0]]:it.answer);
   /* Ein Mengenwort endet auf de; vor einem Selbstlaut wird daraus d’,
      ohne Abstand. Darum wird gegen die Tafel gerechnet, nicht getrennt. */
   const mitMenge=(z)=>{
    for(const q of DD8MENGE)for(const nn of DD8TEIL)
     if(z===dd8Menge(q[0],nn[0]))return {menge:q[0],nomen:nn[0]};
    return null;};
   if(/Welcher Satz|Which sentence|Quelle phrase/.test(it.prompt)){
    const m=/^Il y a (.+) sur la table\.$/.exec(antwort);
    if(!m){falsch.push('Satz unlesbar: '+antwort);continue;}
    if(!mitMenge(m[1]))falsch.push('kein Mengenwort mit Nomen: '+m[1]);
    continue;}
   if(DD8MENGE.some(q=>antwort.indexOf(q[0].replace(/de$/,''))===0)&&!/^(du|de la|de l’|des)$/.test(antwort)){
    if(!mitMenge(antwort))falsch.push('Mengenwort mit fremdem Nomen: '+antwort);
    continue;}
   /* Reiner Artikel */
   const o=DD8TEIL.find(x=>String(it.prompt).indexOf(' '+x[0]+' ')>=0
     ||String(it.prompt).indexOf(' '+x[0])===String(it.prompt).length-x[0].length-1);
   if(!o){falsch.push('Nomen nicht gefunden: '+it.prompt.replace(/\n/g,' ').slice(0,50));continue;}
   if(antwort!==REGEL[o[1]])falsch.push(o[0]+': '+antwort+' statt '+REGEL[o[1]]);
   if(it.type==='single')for(const q of it.options)
    if(['du','de la','de l’','des'].indexOf(q)<0)falsch.push('fremde Antwort: '+q);}
  return {n,arten,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Der Teilungsartikel baut 600 Aufgaben',teil.n===600,teil.n);
 pruef('Es kommen Artikel und Mengenwort vor',(teil.arten.single||0)>0&&(teil.arten.input||0)>0,JSON.stringify(teil.arten));
 pruef('Jeder Artikel folgt der Regel',teil.falsch.length===0,teil.falsch.join(' | '));

 /* ---------- qui und que ---------- */
 const rel=await pg.evaluate(()=>{
  const falsch=[];let n=0;const wort={};
  for(const r of DD8REL){
   if(r.length!==5)falsch.push('Eintrag unvollständig: '+r[0]);
   /* Die Subjektfortsetzung beginnt mit einem Verb, die Objektfortsetzung
      mit einem Satzgegenstand. */
   if(/^(je|j’|tu|il|elle|nous|vous|ils|elles|mon|ma|le|la|les|nous)\b/.test(r[1]))
    falsch.push('Subjektteil beginnt mit Satzgegenstand: '+r[1]);
   if(!/^(je|j’|tu|il|elle|on|nous|vous|ils|elles|mon|ma|mes|le|la|les|notre|votre|leur)\b/.test(r[2]))
    falsch.push('Objektteil ohne Satzgegenstand: '+r[2]);}
  const tp=FRG.find(t=>t.id==='dd8-rel');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   n++;
   if(it.type==='order'){
    const [nomen,w,rest]=it.order;
    const r=DD8REL.find(x=>x[0]===nomen);
    if(!r){falsch.push('Reihe ohne Nomen: '+it.order.join(' / '));continue;}
    wort[w]=(wort[w]||0)+1;
    const sub=rest===r[1];
    if(sub&&w!=='qui')falsch.push('Subjektsatz mit '+w+': '+it.order.join(' '));
    if(!sub&&w==='qui')falsch.push('Objektsatz mit qui: '+it.order.join(' '));
    continue;}
   const antwort=String(it.type==='single'?it.options[it.correct[0]]:it.answer);
   wort[antwort]=(wort[antwort]||0)+1;
   const m=/\n(.+?) ______ (.+)$/.exec(String(it.prompt));
   if(!m){falsch.push('Aufgabe unlesbar: '+String(it.prompt).replace(/\n/g,' ').slice(0,60));continue;}
   const r=DD8REL.find(x=>x[0]===m[1]);
   if(!r){falsch.push('Nomen unbekannt: '+m[1]);continue;}
   const sub=m[2]===r[1];
   const soll=sub?'qui':(/^[aeiouéèêh]/i.test(m[2])?'qu’':'que');
   if(antwort!==soll)falsch.push(m[1]+' + '+m[2].slice(0,20)+': '+antwort+' statt '+soll);}
  return {n,wort,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('qui und que bauen 600 Aufgaben',rel.n===600,rel.n);
 pruef('Beide Wörter kommen vor',(rel.wort['qui']||0)>50&&((rel.wort['que']||0)+(rel.wort['qu’']||0))>50,JSON.stringify(rel.wort));
 pruef('Jedes Bezugswort folgt der Regel',rel.falsch.length===0,rel.falsch.join(' | '));

 /* ---------- passé composé der rückbezüglichen Verben ---------- */
 const prv=await pg.evaluate(()=>{
  const falsch=[];let n=0;
  const HILF={'je':'me suis','tu':'t’es','il':'s’est','elle':'s’est',
   'nous':'nous sommes','vous':'vous êtes','ils':'se sont','elles':'se sont'};
  const END={'je':'','tu':'','il':'','elle':'e','nous':'s','vous':'s','ils':'s','elles':'es'};
  for(const p of DD8PRS){
   if(p[1]!==HILF[p[0]])falsch.push(p[0]+': Hilfsverb '+p[1]+' statt '+HILF[p[0]]);
   if(p[2]!==END[p[0]])falsch.push(p[0]+': Endung «'+p[2]+'» statt «'+END[p[0]]+'»');}
  for(const v of DD8PRV){
   if(!/^(se |s’)/.test(v[0]))falsch.push('kein rückbezügliches Verb: '+v[0]);
   const kern=v[0].replace(/^(se |s’)/,'');
   if(v[1]!==kern.slice(0,-2)+'é')falsch.push(v[0]+': Partizip '+v[1]+' statt '+kern.slice(0,-2)+'é');}
  const tp=FRG.find(t=>t.id==='dd8-pcpr');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   n++;
   const antwort=String(it.type==='single'?it.options[it.correct[0]]:it.answer);
   if(/les mains/.test(antwort)){
    /* Mit eigenem Objekt bleibt das Partizip ohne Endung. */
    const m=/^(\S+) (.+) lavé les mains$/.exec(antwort);
    if(!m){falsch.push('Objektsatz unlesbar: '+antwort);continue;}
    if(HILF[m[1]]!==m[2])falsch.push('Objektsatz mit falschem Hilfsverb: '+antwort);
    continue;}
   const m=/^(\S+) (.+?) ([a-zàâçéèêëîïôöùûü]+)$/.exec(antwort);
   if(!m){falsch.push('Form unlesbar: '+antwort);continue;}
   const [,pers,hilf,part]=m;
   if(HILF[pers]!==hilf)falsch.push(pers+': '+hilf+' statt '+HILF[pers]);
   const v=DD8PRV.find(x=>part.indexOf(x[1])===0);
   if(!v){falsch.push('Partizip unbekannt: '+part);continue;}
   if(part!==v[1]+END[pers])falsch.push(pers+' '+v[0]+': '+part+' statt '+v[1]+END[pers]);
   if(it.type==='single')for(const q of it.options)
    if(/ a /.test(q)&&q===antwort)falsch.push('avoir als richtige Antwort: '+q);}
  return {n,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Das passé composé baut 600 Aufgaben',prv.n===600,prv.n);
 pruef('Hilfsverb und Angleichung stimmen',prv.falsch.length===0,prv.falsch.join(' | '));

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
