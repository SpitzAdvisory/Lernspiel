/* dis donc! 9: die Module «Bienvenue au cinéma» und «Rencontres».

   Beide sind am 1.12.2026 aus dem Wortschatztrainer des Verlags
   gelesen worden, mit getrennten Feldern für Deutsch und Französisch:
   Bienvenue 8 Kartensets mit 146 Karten, Rencontres 19 Kartensets mit
   194 Karten. Die App führt 144 und 194; die zwei Mehrkarten sind das
   zweimal geführte «drôle».

   Geprüft wird die Antwort gegen die Regel: die Angleichung des
   Adjektivs und der Superlativ mit dem Artikel des Nomens (Bienvenue),
   die Präpositionen des Ortes samt Verschmelzung de + le = du und das
   passé composé mit avoir ohne und mit être samt Angleichung
   (Rencontres). */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd9modtest';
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

 /* ---------- Vier Module sind gebaut ---------- */
 const da=await pg.evaluate(()=>{
  const fehlen=[];
  for(const u of [1,2,3,4])for(const f of ['folge','lueck','wahl','aussage'])
   if(!FRG.find(t=>t.id==='dd9-u'+u+'-'+f))fehlen.push('dd9-u'+u+'-'+f);
  return {fehlen, module:DD9U.map(x=>x.u+':'+x.titel[0]),
   buch:DD9.length,
   pakete:DD9U.map(p=>({u:p.u,folge3:p.folge3.length,folge4:p.folge4.length,
    wahl:p.wahl.length,texte:p.texte.length,lueck:p.lueck.length}))};});
 pruef('Alle vier Module tragen die vier Formen',da.fehlen.length===0,da.fehlen.join(','));
 pruef('Die Module heissen nach dem Lehrmittel',
  da.module.join(' · ')==='1:Notre coloc · 2:Bienvenue au cinéma · 3:Jour après jour · 4:Rencontres',
  da.module.join(' · '));
 const mager=da.pakete.filter(x=>x.folge3<12||x.folge4<4||x.wahl<16||x.texte<5||x.lueck<2);
 pruef('Jedes Paket ist vollständig gefüllt',mager.length===0,JSON.stringify(mager));

 /* ---------- Jede Form baut ---------- */
 const bau=await pg.evaluate(()=>{
  const kaputt=[],schief=[];
  for(const u of [2,4])for(const f of ['folge','lueck','wahl','aussage']){
   const tp=FRG.find(t=>t.id==='dd9-u'+u+'-'+f);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<60;k++){
    let it=null;
    try{it=tp.g(lv,{});}catch(e){kaputt.push(tp.id+' lv'+lv+' '+e.message);continue;}
    if(!it||!it.type){kaputt.push(tp.id+' lv'+lv+' kein Item');continue;}
    const pr=String(it.prompt||'');
    if(/undefined|NaN|\[object/.test(pr))schief.push(tp.id+': '+pr.slice(0,40));
    if(it.type==='input'){
     if((pr.match(/______/g)||[]).length!==1)schief.push(tp.id+' Lückenzahl');
     if(/ {2}|\s[.,!?]/.test(pr.replace(/\n/g,' ')))schief.push(tp.id+' Abstand: '+pr.replace(/\n/g,' ').slice(0,46));}
    if(it.type==='single'&&new Set(it.options).size!==it.options.length)
     schief.push(tp.id+' doppelte Antwort');}}
  return {kaputt:[...new Set(kaputt)].slice(0,6),schief:[...new Set(schief)].slice(0,6)};});
 pruef('Beide Module bauen auf jeder Stufe',bau.kaputt.length===0,bau.kaputt.join(' | '));
 pruef('Keine schiefen Aufgaben',bau.schief.length===0,bau.schief.join(' | '));

 /* ---------- Bienvenue: Angleichung und Superlativ ---------- */
 const bv=await pg.evaluate(()=>{
  const falsch=[];let adj=0,sup=0;
  for(const a of DD9ADJ2){
   if(a[0]===a[1])falsch.push('Paar ohne eigene weibliche Form: '+a[0]);
   if(!/e$|se$|le$|te$|ve$/.test(a[1]))falsch.push('weibliche Form ohne -e: '+a[1]);}
  for(const a of DD9INV)if(!/e$/.test(a[0]))falsch.push('unveränderlich, endet aber nicht auf -e: '+a[0]);
  const tp=FRG.find(t=>t.id==='dd9-u2-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   const a=String(it.answer), z=String(it.prompt).split('\n').pop();
   if(/plus/.test(a)){sup++;
    const m=/^(le|la|les) plus (.+)$/.exec(a);
    if(!m){falsch.push('Superlativ unlesbar: '+a);continue;}
    const n=/^(?:C’est|Ce sont) (.+?) ______/.exec(z);
    if(!n){falsch.push('Satz unlesbar: '+z);continue;}
    const o=DD9FILM.find(x=>x[0]===n[1]);
    if(!o){falsch.push('Nomen unbekannt: '+n[1]);continue;}
    const soll={m:'le',f:'la',p:'les'}[o[1]];
    if(m[1]!==soll)falsch.push(n[1]+': '+m[1]+' statt '+soll);
    const adjk=DD9FADJ.find(x=>x[0]===m[2]||x[1]===m[2]||x[0]+'s'===m[2]||x[1]+'s'===m[2]||x[0]===m[2].replace(/s$/,''));
    if(!adjk)falsch.push('Adjektivform unbekannt: '+m[2]);
    else{const weib=o[1]==='f', mehr=o[1]==='p';
     const soll2=(weib?adjk[1]:adjk[0])+(mehr?(/x$/.test(adjk[0])?'':'s'):'');
     if(m[2]!==soll2)falsch.push(n[1]+' + '+adjk[0]+': '+m[2]+' statt '+soll2);}
    continue;}
   adj++;
   const weib=/Ma sœur/.test(z);
   const inv=DD9INV.find(x=>x[0]===a);
   if(inv)continue;
   const p=DD9ADJ2.find(x=>x[0]===a||x[1]===a);
   if(!p){falsch.push('Adjektiv unbekannt: '+a);continue;}
   const soll=weib?p[1]:p[0];
   if(a!==soll)falsch.push((weib?'Ma sœur':'Mon frère')+' + '+p[0]+': '+a+' statt '+soll);}
  return {adj,sup,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Angleichung und Superlativ kommen vor',bv.adj>50&&bv.sup>50,'Adjektiv '+bv.adj+', Superlativ '+bv.sup);
 pruef('Jede Adjektivform folgt dem Nomen',bv.falsch.length===0,bv.falsch.join(' | '));

 /* ---------- Rencontres: Präpositionen und passé composé ---------- */
 const rc=await pg.evaluate(()=>{
  const falsch=[];let prep=0,pc=0,entre=0;
  for(const o of DD9ORT){
   const endetDe=/ de$/.test(o[0]);
   if(!!o[3]!==endetDe)falsch.push(o[0]+': Merkmal '+o[3]+' passt nicht');}
  const tp=FRG.find(t=>t.id==='dd9-u4-lueck');
  for(let k=0;k<600;k++){
   const it=tp.g((k%3)+1,{});
   const a=String(it.answer);
   if(/^entre /.test(a)){entre++;
    const m=/^entre (.+?) et (.+)$/.exec(a);
    if(!m){falsch.push('entre unlesbar: '+a);continue;}
    for(const t of [m[1],m[2]]) if(!DD9MOEBEL.some(x=>x[0]===t))falsch.push('entre mit fremdem Nomen: '+t);
    if(m[1]===m[2])falsch.push('entre mit zweimal demselben Nomen');
    continue;}
   if(/^(ai|as|a|avons|ont|suis|es|est|sommes|sont) /.test(a)){pc++;
    const m=/^(\S+) (\S+)$/.exec(a);
    if(!m){falsch.push('passé composé unlesbar: '+a);continue;}
    const mitEtre=['suis','es','est','sommes','sont'].indexOf(m[1])>=0;
    const tafel=mitEtre?DD9PCE:DD9PCA;
    const v=tafel.find(x=>m[2].indexOf(x[1])===0);
    if(!v){falsch.push('Partizip unbekannt: '+m[2]);continue;}
    const z=String(it.prompt).split('\n').pop();
    /* Bei «je» und einem Selbstlaut verkuerzt ddGapSatz zu «j’______». */
    const sm=/^(j’|je|tu|elles|elle|il|nous)\s?/.exec(z);
    if(!sm){falsch.push('Fürwort fehlt: '+z);continue;}
    const si=DD9U4SUBJ.findIndex(x=>x[0]===(sm[1]==='j’'?'je':sm[1]));
    if(si<0){falsch.push('Fürwort unbekannt: '+sm[1]);continue;}
    const s2=DD9U4SUBJ[si];
    if(m[1]!==(mitEtre?s2[2]:s2[1]))falsch.push(s2[0]+': '+m[1]+' statt '+(mitEtre?s2[2]:s2[1]));
    const soll=v[1]+(mitEtre?s2[3]:'');
    if(m[2]!==soll)falsch.push(s2[0]+' '+v[0]+': '+m[2]+' statt '+soll);
    /* avoir gleicht nie an */
    if(!mitEtre&&m[2]!==v[1])falsch.push('Angleichung bei avoir: '+a);
    continue;}
   prep++;
   const o=DD9ORT.find(x=>a.indexOf(x[0].replace(/ de$/,''))===0);
   if(!o){falsch.push('Präposition unbekannt: '+a);continue;}
   const rest=a.slice(o[0].replace(/ de$/,'').length).trim();
   if(o[3]){
    const m=DD9MOEBEL.find(x=>rest==='du '+x[0].slice(3)||rest==='de '+x[0]);
    if(!m)falsch.push('Verschmelzung falsch: '+a);
    else if(m[1]==='m'&&rest.indexOf('du ')!==0)falsch.push('de le statt du: '+a);
    else if(m[1]!=='m'&&rest.indexOf('de ')!==0)falsch.push('falsches de: '+a);}
   else if(!DD9MOEBEL.some(x=>rest===x[0]))falsch.push('Ort unbekannt: '+a);}
  return {prep,pc,entre,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Präposition, entre und passé composé kommen vor',rc.prep>50&&rc.pc>50&&rc.entre>20,
  'Präposition '+rc.prep+', entre '+rc.entre+', passé composé '+rc.pc);
 pruef('de und le werden zu du, être gleicht an, avoir nicht',rc.falsch.length===0,rc.falsch.join(' | '));

 /* ---------- Der Wortschatz der beiden Module ---------- */
 const ws=await pg.evaluate(async sch=>{
  const liste=await wortschatzEntschluesseln(sch);
  const n={}; for(const t of liste)if(t[1]===9)n[t[0]]=t[5].length;
  return n;},SCHLUESSEL);
 pruef('Bienvenue trägt 39, 48 und 57 Einträge',
  [ws['dd9-2-1'],ws['dd9-2-2'],ws['dd9-2-3']].join(',')==='39,48,57',
  [ws['dd9-2-1'],ws['dd9-2-2'],ws['dd9-2-3']].join(','));
 pruef('Rencontres trägt 95, 43 und 56 Einträge',
  [ws['dd9-4-1'],ws['dd9-4-2'],ws['dd9-4-3']].join(',')==='95,43,56',
  [ws['dd9-4-1'],ws['dd9-4-2'],ws['dd9-4-3']].join(','));

 /* ---------- Texte und Auswahl ---------- */
 const inh=await pg.evaluate(()=>{
  const falsch=[];let t=0,w=0;
  for(const p of DD9U.filter(x=>x.u===2||x.u===4)){
   for(const x of p.texte){t++;
    if(x[1].filter(a=>a[3]===1).length!==2)falsch.push('U'+p.u+': nicht genau zwei richtige Aussagen');
    for(const a of x[1])if(!a[0]||!a[1]||!a[2])falsch.push('U'+p.u+': Aussage ohne alle drei Sprachen');}
   for(const x of p.wahl){w++;
    if(String(x[0]).indexOf('______')<0)falsch.push('U'+p.u+': Auswahl ohne Lücke');
    if(x[2].length!==3)falsch.push('U'+p.u+': '+x[2].length+' falsche Antworten');
    if(x[2].indexOf(x[1])>=0)falsch.push('U'+p.u+': richtige Antwort auch falsch');}}
  return {t,w,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Texte und Auswahl sind sauber',inh.falsch.length===0,inh.falsch.join(' | '));
 pruef('Beide Module bringen 10 Texte und 32 Auswahlaufgaben',inh.t===10&&inh.w===32,inh.t+' / '+inh.w);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
