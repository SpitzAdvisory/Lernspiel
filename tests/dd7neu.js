/* dis donc! 7, neu gebaut aus der Erfassung vom 1.12.2026.

   Zwei Teile werden geprüft.

   Der Wortschatz: 19 Kartensets der Plattform, zweifach erfasst und
   gegen den Gesamtwortschatz jeder Unité gekreuzt, 535 Einträge. Die
   Prüfung zählt sie nach dem Freischalten nach und sieht zu, dass
   jeder Eintrag drei Sprachen trägt.

   Die zwei neuen Themen: der Verbentrainer und die Präpositionen bei
   Orten. Beim Trainer wird die angezeigte Form gegen die Tafel der
   Konjugation nachgerechnet, bei den Orten gegen die Regel - en beim
   weiblichen Land und beim Erdteil, au beim männlichen, aux bei der
   Mehrzahl, à bei der Stadt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd7neutest';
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

 /* ---------- Der Wortschatz nach dem Freischalten ---------- */
 const ws=await pg.evaluate(async sch=>{
  const liste=await wortschatzEntschluesseln(sch);
  const n=ddvAnmelden(liste);
  const b7=liste.filter(t=>t[1]===7);
  const leer=[],kurz=[],zwei=[];
  for(const t of b7)for(const e of t[5]){
   if(!e[0]||!e[1])leer.push(t[0]+': '+JSON.stringify(e));
   if(!e[2])kurz.push(t[0]+': '+e[0]);
   if(/\s\/\s/.test(e[0]))zwei.push(t[0]+': '+e[0]);}
  return {themen:b7.length,eintraege:b7.reduce((s,t)=>s+t[5].length,0),
   jeThema:b7.map(t=>t[0]+'='+t[5].length).join(' '),
   leer:leer.slice(0,5),kurz:kurz.slice(0,5),zwei:zwei.slice(0,5),
   angemeldet:n,imSpiel:FRTOPICS.filter(t=>t.y===7).length};},SCHLUESSEL);
 pruef('Band 7 führt 19 Wortschatzthemen',ws.themen===19,ws.themen);
 pruef('Band 7 führt 535 Einträge',ws.eintraege===535,ws.eintraege);
 pruef('Kein Eintrag ohne Französisch oder Deutsch',ws.leer.length===0,ws.leer.join(' | '));
 pruef('Jeder Eintrag trägt auch Englisch',ws.kurz.length===0,ws.kurz.join(' | '));
 pruef('Keine französische Seite mit zwei Wörtern aus der Erfassung',ws.zwei.length===0,ws.zwei.join(' | '));
 pruef('Die 19 Themen stehen im Spiel',ws.imSpiel===19,ws.imSpiel+' | '+ws.jeThema);
 const soll='dd7-1-1=19 dd7-1-2=31 dd7-1-3=31 dd7-2-1=40 dd7-2-2=35 dd7-2-3=22 '
  +'dd7-3-1=29 dd7-3-2=8 dd7-3-3=22 dd7-3-4=32 dd7-4-1=26 dd7-4-2=40 dd7-4-3=23 '
  +'dd7-5-1=17 dd7-5-2=32 dd7-5-3=33 dd7-6-1=43 dd7-6-2=33 dd7-6-3=19';
 pruef('Jedes Thema hat die Zahl der Kartensets',ws.jeThema===soll,ws.jeThema);

 /* ---------- Die zwei neuen Themen sind angemeldet ---------- */
 const da=await pg.evaluate(()=>({
  verbes:!!FRG.find(t=>t.id==='dd7-verbes'),
  pays:!!FRG.find(t=>t.id==='dd7-pays'),
  jahr:[FRG.find(t=>t.id==='dd7-verbes'),FRG.find(t=>t.id==='dd7-pays')].map(t=>t&&t.y).join(','),
  imBuch:['dd7-verbes','dd7-pays'].every(i=>DD7.indexOf(i)>=0),
  verweise:['frg5-etre','frg5-avoir','frg6-quest','frg6-adj','frg7-aller','frg7-faire',
   'frg7-irre','frg7-prep','frg8-fp','frg8-pc','frg8-comp'].filter(i=>DD7.indexOf(i)>=0),
  verben:DD7IRR.length, orte:DD7ORT.length}));
 pruef('Der Verbentrainer ist angemeldet',da.verbes);
 pruef('Die Präpositionen bei Orten sind angemeldet',da.pays);
 pruef('Beide tragen das Jahr 7',da.jahr==='7,7',da.jahr);
 pruef('Beide stehen im Buch von Band 7',da.imBuch);
 pruef('Das Buch nennt die elf schon gebauten Themen',da.verweise.length===11,da.verweise.join(','));
 pruef('Der Trainer führt 18 Verben',da.verben===18,da.verben);
 pruef('Die Ortsliste führt 30 Orte',da.orte===30,da.orte);

 /* ---------- Der Verbentrainer: jede Form gegen die Tafel ---------- */
 const vb=await pg.evaluate(()=>{
  const PR=['je','tu','il','nous','vous','ils'];
  const falsch=[];let geprueft=0,formen=0;
  const alle=new Set();
  for(const k of DD7IRR){const V=IRR[k];
   if(!V){falsch.push(k+' fehlt in IRR');continue;}
   if(V.f.length!==6)falsch.push(k+' hat '+V.f.length+' Formen');
   V.f.forEach((f,i)=>{formen++;
    if(!f||/\s/.test(f))falsch.push(k+' P'+i+': «'+f+'»');});
   alle.add(V.inf);}
  if(alle.size!==DD7IRR.length)falsch.push('doppelte Grundform in DD7IRR');
  const tp=FRG.find(t=>t.id==='dd7-verbes');
  for(let n=0;n<600;n++){
   const it=tp.g((n%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   geprueft++;
   /* Welche Grundform ist gemeint? Sie steht in der Frage. */
   const txt=String(it.prompt||'');
   const V=DD7IRR.map(k=>IRR[k]).sort((x,y)=>y.inf.length-x.inf.length)
    .find(v=>new RegExp('(^|[^a-zàâäçéèêëîïôöùûü])'+v.inf+'([^a-zàâäçéèêëîïôöùûü]|$)').test(txt));
   if(it.type==='single'){
    const richtig=it.options[it.correct[0]];
    if(!V){falsch.push('Auswahl ohne Grundform: '+txt.replace(/\n/g,' ').slice(0,50));continue;}
    const m=/^(je|j’|tu|ils|il|nous|vous)/.exec((txt.split('\n')[1]||'').trim());
    if(!m){falsch.push('Auswahl ohne Person: '+txt.replace(/\n/g,' ').slice(0,50));continue;}
    const i=PR.indexOf(m[1]==='j’'?'je':m[1]);
    const soll=(PR[i]==='je'&&/^[aeiouéèêœh]/i.test(V.f[i]))?'j’'+V.f[i]:PR[i]+' '+V.f[i];
    if(richtig!==soll)falsch.push('Auswahl '+V.inf+' P'+i+': '+richtig+' statt '+soll);
    /* Die falschen Antworten sind andere Formen desselben Verbs. */
    for(const o of it.options)if(o!==richtig&&V.f.every(f=>o.indexOf(f)<0))
     falsch.push('fremde Antwort bei '+V.inf+': '+o);}
   else if(it.type==='input'){
    if(!V){falsch.push('Lücke ohne Grundform: '+txt.replace(/\n/g,' ').slice(0,50));continue;}
    const m=/^(je|j’|tu|ils|il|nous|vous)\s/.exec((txt.split('\n')[1]||'').trim());
    if(!m){falsch.push('Lücke ohne Person: '+txt.replace(/\n/g,' ').slice(0,60));continue;}
    const i=PR.indexOf(m[1]==='j’'?'je':m[1]);
    const soll=(PR[i]==='je'&&/^[aeiouéèêœh]/i.test(V.f[i]))?'j’'+V.f[i]:PR[i]+' '+V.f[i];
    if(it.answer!==soll)falsch.push('Lücke '+V.inf+' P'+i+': '+it.answer+' statt '+soll);}
   else if(it.type==='order'){
    if(!Array.isArray(it.order)||it.order.length<2)falsch.push('Reihe zu kurz');
    else{const form=z=>z.replace(/^(j’|je|tu|ils|il|nous|vous)\s*/,'');
     const V2=DD7IRR.map(k=>IRR[k]).find(v=>v.f.indexOf(form(it.order[0]))>=0);
     if(!V2)falsch.push('Reihe ohne Verb: '+it.order.join(' '));
     else{/* Die Reihe folgt je, tu, il, nous, vous, ils. Mehrere Personen
         teilen dieselbe Form, darum entscheidet das Fuerwort. */
      const pr=it.order.map(z=>{const m=/^(j’|je|tu|ils|il|nous|vous)/.exec(z);
       return m?PR.indexOf(m[1]==='j’'?'je':m[1]):-1;});
      if(pr.some(x=>x<0))falsch.push('Reihe ohne Fürwort: '+it.order.join(' / '));
      for(let q=1;q<pr.length;q++)if(pr[q]<=pr[q-1])
       falsch.push('Reihe verdreht: '+it.order.join(' / '));
      /* Und jede Zeile traegt die Form, die zu ihrem Fuerwort gehoert. */
      it.order.forEach((z,q)=>{if(pr[q]>=0&&form(z)!==V2.f[pr[q]])
       falsch.push('Reihe falsch: '+z+' statt '+V2.f[pr[q]]);});}}}}
  return {geprueft,formen,falsch:[...new Set(falsch)].slice(0,8)};});
 pruef('Der Trainer baut 600 Aufgaben',vb.geprueft===600,vb.geprueft);
 pruef('108 Formen stehen in der Tafel',vb.formen===108,vb.formen);
 pruef('Jede Form stimmt mit der Konjugation',vb.falsch.length===0,vb.falsch.join(' | '));

 /* ---------- Die Orte: jede Präposition gegen die Regel ---------- */
 const ot=await pg.evaluate(()=>{
  const REGEL={f:'en',k:'en',m:'au',p:'aux',s:'à'};
  const falsch=[];let geprueft=0;
  for(const o of DD7ORT){
   if(o.length!==5)falsch.push('Eintrag unvollständig: '+o[0]);
   const p=o[1].split(' ')[0];
   if(p!==REGEL[o[2]])falsch.push(o[0]+': '+p+' statt '+REGEL[o[2]]);
   if(o[1].indexOf(o[0].replace(/^(les|le|la|l’)\s?/,''))<0)
    falsch.push(o[0]+' fehlt in «'+o[1]+'»');}
  const tp=FRG.find(t=>t.id==='dd7-pays');
  const arten={};
  for(let n=0;n<600;n++){
   const it=tp.g((n%3)+1,{});
   if(!it||!it.type){falsch.push('kein Item');break;}
   geprueft++;arten[it.type]=(arten[it.type]||0)+1;
   if(it.type==='single'){
    const richtig=it.options[it.correct[0]];
    const ortZeile=(String(it.prompt).split('\n')[1]||'').trim();
    if(/^Je vais/.test(ortZeile)){
     /* Gefragt ist die Präposition zum angezeigten Ort. */
     const rest=ortZeile.replace(/^Je vais ______\s*/,'');
     const o=DD7ORT.find(x=>x[1].slice(x[1].split(' ')[0].length).trim()===rest);
     if(!o)falsch.push('Ort unbekannt: '+rest);
     else if(richtig!==REGEL[o[2]])falsch.push(rest+': '+richtig+' statt '+REGEL[o[2]]);
     for(const q of it.options)if(['en','au','aux','à'].indexOf(q)<0)
      falsch.push('fremde Antwort: '+q);}
    else{
     /* Gefragt ist der Ort zur angezeigten Präposition. */
     const m=/«(en|au|aux|à)»/.exec(String(it.prompt))||/“(en|au|aux|à)”/.exec(String(it.prompt))||/«\s*(en|au|aux|à)\s*»/.exec(String(it.prompt));
     const o=DD7ORT.find(x=>x[0]===richtig);
     if(!o)falsch.push('Antwort kein Ort: '+richtig);
     else if(m&&REGEL[o[2]]!==m[1])falsch.push(richtig+' passt nicht zu '+m[1]);
     if(m)for(const q of it.options){const x=DD7ORT.find(y=>y[0]===q);
      if(x&&x!==o&&REGEL[x[2]]===m[1])falsch.push('zweite richtige Antwort: '+q);}}}
   else if(it.type==='input'){
    const o=DD7ORT.find(x=>x[1]===it.answer);
    if(!o)falsch.push('Antwort nicht in der Liste: '+it.answer);
    else{const zeile=(String(it.prompt).split('\n')[1]||'').trim();
     if(zeile.indexOf(o[3])<0&&zeile.indexOf(o[4])<0)
      falsch.push('Auftrag nennt den Ort nicht: '+zeile);}}}
  return {geprueft,arten,falsch:[...new Set(falsch)].slice(0,8)};});
 pruef('Die Orte bauen 600 Aufgaben',ot.geprueft===600,ot.geprueft);
 pruef('Es kommen Auswahl und Lücke vor',(ot.arten.single||0)>0&&(ot.arten.input||0)>0,JSON.stringify(ot.arten));
 pruef('Jede Präposition folgt der Regel',ot.falsch.length===0,ot.falsch.join(' | '));

 /* ---------- Die sechs Unités bleiben vollständig ---------- */
 const u=await pg.evaluate(()=>{
  const kaputt=[];
  for(let n=1;n<=6;n++)for(const f of ['folge','lueck','wahl','aussage']){
   const tp=FRG.find(t=>t.id==='dd7-u'+n+'-'+f);
   if(!tp){kaputt.push('dd7-u'+n+'-'+f+' fehlt');continue;}
   for(let lv=1;lv<=3;lv++)
    try{const it=tp.g(lv,{});if(!it||!it.type)kaputt.push(tp.id+' lv'+lv+' kein Item');}
    catch(e){kaputt.push(tp.id+' lv'+lv+' '+e.message);}}
  return {kaputt:kaputt.slice(0,8),anzahl:DD7.length};});
 pruef('Alle 24 Formen der sechs Unités bauen',u.kaputt.length===0,u.kaputt.join(' | '));
 pruef('Das Buch von Band 7 führt 40 Themen',u.anzahl===40,u.anzahl);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
