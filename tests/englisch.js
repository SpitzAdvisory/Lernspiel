/* Englisch Primarschule, Vorstufe und Klassen 3 bis 6.
   Geprueft wird: dass jedes Thema auf jeder Stufe eine brauchbare Aufgabe
   liefert, dass alle sechs Kompetenzbereiche des Lehrplans besetzt sind,
   dass die deutschen Texte der Schweizer Schreibung folgen, und dass kein
   Satz mit einem W-Wort beginnt, ohne eine Frage zu sein. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:900,height:900}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof ENT!=='undefined'&&typeof EN_GAME!=='undefined');

 /* ---------- Aufbau ---------- */
 const bau=await pg.evaluate(()=>({
  anzahl:ENT.length,
  ids:ENT.map(x=>x.id),
  doppelt:ENT.map(x=>x.id).filter((x,i,a)=>a.indexOf(x)!==i),
  jahre:[...new Set(ENT.map(x=>x.y))].sort((a,b)=>a-b),
  spiel:EN_GAME.id,
  titelDa:['de','en','fr'].every(l=>T[l]&&T[l].enp_title),
  gefunden:ENT.every(x=>!!mtopic(x.id)),
  bereich:SPIEL_BEREICH['en-primar'],
  art:artVon(EN_GAME),
  themenAmSpiel:EN_GAME.gen.topics.length}));
 pruef('Das Spiel heisst en-primar',bau.spiel==='en-primar',bau.spiel);
 pruef('Der Spieltitel steht in allen drei Sprachen',bau.titelDa===true);
 pruef('Kein Thema ist doppelt eingetragen',bau.doppelt.length===0,bau.doppelt.join(','));
 pruef('Alle Themen sind über mtopic auffindbar',bau.gefunden===true);
 pruef('Alle Themen hängen am Spiel',bau.themenAmSpiel===bau.anzahl,bau.themenAmSpiel+'/'+bau.anzahl);
 pruef('Das Spiel steht im Gebiet Englisch',bau.bereich==='en',bau.bereich);
 pruef('Das Spiel ist als Lehrplanspiel eingeordnet',bau.art==='lp21',bau.art);
 pruef('Die Vorstufe und die Klassen 3 bis 6 sind besetzt',
  JSON.stringify(bau.jahre)==='[1,3,4,5,6]',JSON.stringify(bau.jahre));
 pruef('Mindestens dreissig Themen sind eingetragen',bau.anzahl>=30,bau.anzahl);

 /* ---------- Das Spiel steht in der Liste der eingebauten Spiele ---------- */
 const liste=await pg.evaluate(()=>{
  try{const g=spielAusId('en-primar');return !!(g&&g.id==='en-primar'&&g.title);}catch(e){return 'Fehler: '+e.message;}});
 pruef('Das Spiel ist über seine Kennung auffindbar',liste===true,liste);

 /* ---------- Jedes Thema liefert auf jeder Stufe eine Aufgabe ---------- */
 const lauf=await pg.evaluate(()=>{
  const kaputt=[],ohneHilfe=[],ohneTon=[];
  const mitTon=new Set();
  for(const tp of ENT){
   for(let lv=1;lv<=3;lv++){
    for(let k=0;k<20;k++){
     let it=null;
     try{it=tp.g(lv);}catch(e){kaputt.push(tp.id+' St'+lv+': '+e.message);break;}
     if(!it||!it.prompt){kaputt.push(tp.id+' St'+lv+' ohne Frage');break;}
     if(!it.steps||!it.steps.length)ohneHilfe.push(tp.id);
     if(it.sound){mitTon.add(tp.id);
      if(it.spr!=='en')ohneTon.push(tp.id+' spricht nicht englisch: '+it.spr);}
     if(it.type==='single'){
      if(!it.options||it.options.length<2)kaputt.push(tp.id+' zu wenige Antworten');
      else if(new Set(it.options).size!==it.options.length)kaputt.push(tp.id+' doppelte Antwort: '+it.options.join('/'));
      else if(!it.correct||it.correct[0]!==0)kaputt.push(tp.id+' Lösung nicht an Stelle 0');
      else if(it.options.some(o=>o===undefined||o===null||o===''))kaputt.push(tp.id+' leere Antwort');}
     if(it.type==='input'&&!it.answer)kaputt.push(tp.id+' ohne Lösung');
     if(it.type==='order'){
      if(!it.order||it.order.length<3)kaputt.push(tp.id+' zu wenige Wörter');
      else if(new Set(it.order).size!==it.order.length)kaputt.push(tp.id+' Wort doppelt: '+it.order.join(' '));}
     if(it.type==='speak'&&!(it.accept&&it.accept.length))kaputt.push(tp.id+' ohne gültige Antwort');}}}
  return {kaputt:[...new Set(kaputt)],ohneHilfe:[...new Set(ohneHilfe)],
   ohneTon:[...new Set(ohneTon)],mitTon:mitTon.size};});
 pruef('Jedes Thema liefert auf jeder Stufe eine brauchbare Aufgabe',
  lauf.kaputt.length===0,lauf.kaputt.slice(0,4).join(' | '));
 pruef('Jede Aufgabe bringt einen Lösungsweg mit',lauf.ohneHilfe.length===0,lauf.ohneHilfe.join(','));
 pruef('Wo gesprochen wird, spricht die englische Stimme',
  lauf.ohneTon.length===0,lauf.ohneTon.slice(0,3).join(' | '));
 pruef('Die meisten Themen sprechen',lauf.mitTon>=20,lauf.mitTon);

 /* ---------- Alle sechs Kompetenzbereiche sind besetzt ---------- */
 const ber=await pg.evaluate(()=>{
  const gesucht={'Hören':0,'Lesen':0,'Sprechen':0,'Schreiben':0,'Wortschatz':0,
   'Aussprache':0,'Grammatik':0,'Rechtschreibung':0};
  for(const tp of ENT){
   const c=String(tp.c[0]);
   for(const k of Object.keys(gesucht))if(c.includes('Kompetenzbereich '+k)||c.includes(', '+k+'.'))gesucht[k]++;}
  return gesucht;});
 for(const k of ['Hören','Lesen','Sprechen','Schreiben','Wortschatz','Aussprache','Grammatik','Rechtschreibung'])
  pruef('Der Bereich '+k+' ist besetzt',ber[k]>0,ber[k]);

 /* ---------- Die Vorstufe kommt ohne Lesen und Schreiben aus ---------- */
 const vor=await pg.evaluate(()=>{
  const schlecht=[];
  for(const tp of ENT.filter(x=>x.y===1)){
   for(let k=0;k<20;k++){
    const it=tp.g(1);
    if(it.type==='input'||it.type==='order')schlecht.push(tp.id+' verlangt Schreiben');
    if(!it.sound)schlecht.push(tp.id+' ohne Ton');}}
  return [...new Set(schlecht)];});
 pruef('Die Vorstufe hört und wählt, sie schreibt nicht',vor.length===0,vor.join(' | '));

 /* ---------- Schweizer Schreibung ---------- */
 const ch=await pg.evaluate(()=>{
  const schlecht=[];
  for(const tp of ENT){
   const txt=JSON.stringify([tp.n,tp.c]);
   if(txt.includes('ß'))schlecht.push(tp.id+' scharfes s im Titel oder in der Erklärung');
   if(/[„“]/.test(txt))schlecht.push(tp.id+' deutsche Anführungszeichen');
   for(let lv=1;lv<=3;lv++)for(let k=0;k<10;k++){
    const it=tp.g(lv);
    const s=JSON.stringify([it.prompt,it.options||'',it.steps||'',it.satz||'']);
    if(s.includes('ß'))schlecht.push(tp.id+' scharfes s in der Aufgabe');
    if(/[„“]/.test(s))schlecht.push(tp.id+' deutsche Anführungszeichen in der Aufgabe');}}
  return [...new Set(schlecht)];});
 pruef('Nirgends ein scharfes s und keine deutschen Anführungszeichen',ch.length===0,ch.join(' | '));

 /* ---------- Kein Satz beginnt mit einem W-Wort, ausser er fragt ----------
    Geprueft wird Satz fuer Satz. Englische Fragewoerter stehen als Lernstoff
    in den Antwortmöglichkeiten; geprueft werden darum die deutschen Texte,
    also Titel, Erklaerung, Frage und Loesungsweg. */
 const w=await pg.evaluate(()=>{
  const WW=['warum','wenn','was','wer','wo','wie','wann','welche','welcher','welches',
   'welchen','welchem','worum','weshalb','wem','wen','wobei','womit','wodurch','woraus','wofür'];
  const schlecht=[];
  const pruefeText=(id,was,text)=>{
   for(const satz of String(text).split(/(?<=[.!?])\s+|\n/)){
    const t=satz.trim();if(!t)continue;
    const erstes=(t.match(/^[«»"'(\s]*([A-Za-zÄÖÜäöüa-z]+)/)||[])[1];
    if(!erstes)continue;
    if(WW.includes(erstes.toLowerCase())&&!/\?[»")'\]\s]*$/.test(t))
     schlecht.push(id+' ('+was+'): '+t.slice(0,60));}};
  for(const tp of ENT){
   pruefeText(tp.id,'Titel',tp.n[0]);
   pruefeText(tp.id,'Erklärung',tp.c[0]);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<10;k++){
    const it=tp.g(lv);
    pruefeText(tp.id,'Frage',it.prompt);
    for(const s of (it.steps||[]))pruefeText(tp.id,'Weg',s);}}
  return [...new Set(schlecht)];});
 pruef('Kein Satz beginnt mit einem W-Wort, ohne zu fragen',w.length===0,w.slice(0,4).join(' | '));
 pruef('Kein Titel ist eine Frage',
  await pg.evaluate(()=>ENT.every(tp=>!/\?/.test(tp.n[0]))));

 /* ---------- Fachliche Stichproben ---------- */
 const fach=await pg.evaluate(()=>{
  const falsch=[];
  /* a und an: an steht vor Vokalklang, und hour sowie uniform sind die Ausnahmen */
  for(const [w,art] of EAAN.map(x=>[x[0],x[1]])){
   if(w==='hour'&&art!=='an')falsch.push('hour braucht an');
   if(w==='uniform'&&art!=='a')falsch.push('uniform braucht a');
   if(!['hour','uniform'].includes(w)){
    const vokal='aeiou'.includes(w[0]);
    if(vokal&&art!=='an')falsch.push('an fehlt: '+w);
    if(!vokal&&art!=='a')falsch.push('a fehlt: '+w);}}
  /* Mehrzahl: die angegebene Form muss zur Regel passen */
  for(const [ein,mehr,regel] of EPLURAL){
   if(regel==='s'&&mehr!==ein+'s')falsch.push('Mehrzahl s: '+ein+'/'+mehr);
   if(regel==='es'&&mehr!==ein+'es')falsch.push('Mehrzahl es: '+ein+'/'+mehr);
   if(regel==='ies'&&mehr!==ein.slice(0,-1)+'ies')falsch.push('Mehrzahl ies: '+ein+'/'+mehr);}
  /* Stumme Buchstaben: der genannte Buchstabe muss im Wort stehen */
  for(const [w,b] of ESTUMM)if(!w.toLowerCase().includes(b))falsch.push('stummer Buchstabe fehlt: '+w+'/'+b);
  /* th: kein Wort steht in beiden Listen */
  for(const w of ETH_STIMMLOS)if(ETH_STIMMHAFT.includes(w))falsch.push('th doppelt: '+w);
  /* -ed: id nur nach t oder d */
  for(const [w,laut] of EED.map(x=>[x[0],x[1]])){
   const stamm=w.replace(/ed$/,'');
   if(laut==='id'&&!/[td]$/.test(stamm))falsch.push('id ohne t oder d: '+w);
   if(laut!=='id'&&/[td]$/.test(stamm))falsch.push('t oder d ohne id: '+w);}
  /* Verdoppelung: die Angabe muss zur Form passen */
  for(const [v,ing,ja] of EDOPPEL){
   const doppelt=new RegExp('([a-z])\\1ing$').test(ing);
   if(ja==='ja'&&!doppelt)falsch.push('Verdoppelung fehlt: '+ing);
   if(ja==='nein'&&doppelt)falsch.push('Verdoppelung zu viel: '+ing);}
  /* Steigerung: drei Stufen, alle verschieden */
  for(const [g,k,s] of ESTEIG.map(x=>[x[0],x[1],x[2]])){
   if(g===k||k===s)falsch.push('Steigerung nicht unterschieden: '+g);
   if(!/^the /.test(s))falsch.push('höchste Stufe ohne the: '+s);}
  /* Wortfelder: keine leeren Einträge, kein deutsches Wort doppelt im Feld */
  for(const [name,liste] of Object.entries(EW)){
   for(const [en,de] of liste)if(!en||!de)falsch.push('leerer Eintrag im Feld '+name);
   const des=liste.map(x=>x[1]);
   const d=des.filter((x,i)=>des.indexOf(x)!==i);
   if(d.length)falsch.push('Bedeutung doppelt im Feld '+name+': '+d.join(','));
   if(liste.length<8)falsch.push('Feld '+name+' zu klein: '+liste.length);}
  /* Lesetexte: jede Frage hat genau eine Lösung und drei Ablenker */
  for(const [text,fragen] of ELESE){
   if(text.split(/\s+/).length<25)falsch.push('Lesetext zu kurz');
   for(const [f,r,ab] of fragen){
    if(ab.includes(r))falsch.push('Lösung unter den Ablenkern: '+f);
    if(ab.length<3)falsch.push('zu wenige Ablenker: '+f);}}
  for(const [satz,fragen] of EHOER4)
   for(const [f,r,ab] of fragen)if(ab.includes(r))falsch.push('Hörlösung unter den Ablenkern: '+f);
  return falsch;});
 pruef('a und an stehen nach dem Klang',!fach.some(x=>/^(an|a) fehlt|braucht/.test(x)),
  fach.filter(x=>/fehlt:|braucht/.test(x)).slice(0,3).join(' | '));
 pruef('Jede Mehrzahlform passt zu ihrer Regel',!fach.some(x=>x.startsWith('Mehrzahl')),
  fach.filter(x=>x.startsWith('Mehrzahl')).join(' | '));
 pruef('Die Endung id steht nur nach t oder d',
  !fach.some(x=>x.includes('id ohne')||x.includes('ohne id')),
  fach.filter(x=>x.includes('id')).join(' | '));
 pruef('Die Verdoppelung vor -ing ist richtig gekennzeichnet',
  !fach.some(x=>x.includes('Verdoppelung')),fach.filter(x=>x.includes('Verdoppelung')).join(' | '));
 pruef('Die drei Steigerungsstufen sind unterschieden',
  !fach.some(x=>x.includes('Steigerung')||x.includes('ohne the')),
  fach.filter(x=>x.includes('Steigerung')||x.includes('ohne the')).join(' | '));
 pruef('Keine Lösung steht unter ihren eigenen Ablenkern',
  !fach.some(x=>x.includes('Ablenkern')),fach.filter(x=>x.includes('Ablenkern')).slice(0,3).join(' | '));
 pruef('Alle fachlichen Stichproben bestehen',fach.length===0,fach.slice(0,4).join(' | '));

 /* ---------- Der Lehrplan-Hinweis steht an jedem Thema ---------- */
 const lp=await pg.evaluate(()=>{
  const ohne=ENT.filter(tp=>!/Lehrplan 21, Englisch/.test(String(tp.c[0]))).map(tp=>tp.id);
  /* Eine Kompetenznummer darf nicht stehen: die kantonale Nummerierung ist
     nicht belegt. Die Grundfassung der D-EDK fuehrt Englisch als zweite
     Fremdsprache und nummeriert FS2E. */
  const mitNummer=ENT.filter(tp=>/FS\dE\.\d/.test(String(tp.c[0]))).map(tp=>tp.id);
  const ohneEmpfehlung=ENT.filter(tp=>!/Empfehlung|recommendation|recommandation/.test(String(tp.c[0]))).map(tp=>tp.id);
  return {ohne,mitNummer,ohneEmpfehlung};});
 pruef('Jedes Thema nennt seinen Kompetenzbereich',lp.ohne.length===0,lp.ohne.join(','));
 pruef('Kein Thema erfindet eine Kompetenznummer',lp.mitNummer.length===0,lp.mitNummer.join(','));
 pruef('Jedes Thema kennzeichnet die Klasse als Empfehlung',lp.ohneEmpfehlung.length===0,lp.ohneEmpfehlung.join(','));

 for(const [s,n,x] of aus)console.log(s,n,x);
 if(perr.length)console.log('SEITENFEHLER:',perr.slice(0,3).join(' | '));
 const f=aus.filter(x=>x[0]==='FAIL').length;
 console.log(f||perr.length?'>>> NICHT BESTANDEN':'>>> alles bestanden');
 await b.close();srv.close();
 process.exit(f||perr.length?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
