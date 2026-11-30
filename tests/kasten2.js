/* Mathematik 2 im Kaestchengitter: Brueche, Bruchgleichungen, Pythagoras.

   Urs am 30.11.2026: die Rechnung in einer Gleichung muss als solche
   erkennbar und von der Gleichung und den Kaestchen sichtbar getrennt
   sein. Darum steht sie hinter einem senkrechten Strich, kleiner und
   gedaempft - und diese Datei prueft, dass sie dort auch steht.

   Geprueft wird die Rechnung, nicht die Darstellung: die gedruckte
   Zeile wird zurueckgelesen, selbst gerechnet und mit den Kaestchen
   verglichen. Dazu die Breite: das Gitter muss auf dem iPad in die
   Karte passen, ohne dass gerollt werden muss. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/ka2test';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:810,height:1080}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,140)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={fehlt:[],kapitel:[],gitter:[],rechnung:[],nach:[],typen:{},zahl:0,formen:{}};
  const IDS=['m8-bruch-kasten','m8-bruchgleichung-kasten','m8-pythagoras-kasten'];
  for(const id of IDS){
   const tp=MT.find(t=>t.id===id);
   if(!tp){o.fehlt.push('Thema fehlt: '+id);continue;}
   if(tp.y!==8)o.fehlt.push(id+': Klasse '+tp.y);
   if(tp.n.length!==3||tp.c.length!==3)o.fehlt.push(id+': nicht drei Sprachen');
   if(STIFTTHEMEN.indexOf(id)<0)o.fehlt.push(id+': nicht in STIFTTHEMEN');}
  for(const [kap,quelle] of [['lmv2-1b','m8-bruch-kasten'],['lmv2-1c','m8-bruchgleichung-kasten'],
                             ['lmv2-2a','m8-pythagoras-kasten'],['lmv2-2d','m8-pythagoras-kasten']]){
   const tp=MT.find(t=>t.id===kap);
   if(!tp){o.kapitel.push('Kapitel fehlt: '+kap);continue;}
   let da=false;
   for(let k=0;k<400&&!da;k++){try{const it=tp.g(2,{});if(it&&it.type==='stellen')da=true;}catch(e){}}
   if(!da)o.kapitel.push(kap+' zieht nicht aus '+quelle);}

  const voll=z=>(z.fix||[]).map((f,i)=>f!==undefined?f:(z.z[i]!==undefined?String(z.z[i]):'')).join('');
  const ohne=s=>String(s).replace(/\s+/g,'');

  for(const id of IDS){
   const tp=MT.find(t=>t.id===id);if(!tp)continue;
   for(const lv of [1,2,3])for(let k=0;k<100;k++){
    let it=null;
    try{it=tp.g(lv,{});}catch(e){o.rechnung.push(id+' lv'+lv+': '+e.message);break;}
    if(!it){o.rechnung.push(id+' lv'+lv+': kein Item');break;}
    o.zahl++;o.typen[it.type]=(o.typen[it.type]||0)+1;
    if(it.type!=='stellen'){o.gitter.push(id+': Typ '+it.type);continue;}
    const G=it.gitter;
    if(G.op!=='gl')o.gitter.push(id+': op '+G.op);
    if(G.kopf)o.gitter.push(id+': Stellenkopf an');
    for(const z of G.zeilen){
     if(z.fix.length!==G.breite||z.z.length!==G.breite)o.gitter.push(id+': Zeilenbreite');
     for(let i=0;i<G.breite;i++){
      if(z.fix[i]!==undefined&&z.z[i]!==undefined)o.gitter.push(id+': Spalte '+i+' doppelt');
      const v=z.z[i];
      if(v!==undefined&&(!Number.isInteger(v)||v<0||v>9))o.gitter.push(id+': Kästchen '+v);}}
    if(!it.explanation)o.gitter.push(id+': ohne Erklärung');
    /* Jede Zeile ausser der letzten nennt ihre Rechnung. */
    const mitNach=G.zeilen.filter(z=>z.nach).length;
    if(mitNach<1)o.nach.push(id+': keine Zeile nennt die Rechnung');
    if(G.zeilen[G.zeilen.length-1].nach&&id!=='m8-pythagoras-kasten'&&id!=='m8-bruch-kasten')
     o.nach.push(id+': auch die Ergebniszeile trägt eine Rechnung');

    const zeilen=G.zeilen.map(voll);

    if(id==='m8-pythagoras-kasten'){
     o.formen['pythagoras']=(o.formen['pythagoras']||0)+1;
     const w=zeilen.map(ohne);
     const m=[w[0].match(/^([abc])²=(\d+)$/),w[1].match(/^([abc])²=(\d+)$/),
              w[2].match(/^([abc])²=(\d+)$/),w[3].match(/^([abc])=(\d+)$/)];
     if(m.some(x=>!x)){o.rechnung.push('Pythagoras: Zeilen nicht lesbar: '+w.join(' / '));continue;}
     const q={};m.slice(0,3).forEach(x=>{q[x[1]]=+x[2];});
     const letzte=m[3];
     if(q.a+q.b!==q.c&&!(q.c-q.a===q.b))o.rechnung.push('Pythagoras: '+JSON.stringify(q));
     if(q.a+q.b!==q.c)o.rechnung.push('Pythagoras: a²+b² ≠ c²: '+JSON.stringify(q));
     const soll=Math.sqrt(q[letzte[1]]);
     if(!Number.isInteger(soll)||+letzte[2]!==soll)
      o.rechnung.push('Pythagoras: '+letzte[1]+' = '+letzte[2]+' statt '+soll);
     if(it.answer!==letzte[2])o.rechnung.push('Pythagoras: answer '+it.answer+' statt '+letzte[2]);
     continue;}

    if(id==='m8-bruchgleichung-kasten'){
     o.formen['bruchgleichung']=(o.formen['bruchgleichung']||0)+1;
     const kopf=ohne(zeilen[0]).match(/^([xy])\/(\d+)\+(\d+)\/(\d+)=(\d+)$/);
     if(!kopf){o.rechnung.push('Bruchgleichung: Kopf nicht lesbar: '+ohne(zeilen[0]));continue;}
     const v=kopf[1],a=+kopf[2],bb=+kopf[3],c=+kopf[4],d=+kopf[5];
     const soll=a*(d-bb/c);
     if(!Number.isInteger(soll)||soll<2)
      {o.rechnung.push('Bruchgleichung: Lösung '+soll+' bei '+ohne(zeilen[0]));continue;}
     const letzte=ohne(zeilen[zeilen.length-1]).match(/^([xy])=(\d+)$/);
     if(!letzte||+letzte[2]!==soll)
      o.rechnung.push('Bruchgleichung: '+ohne(zeilen[zeilen.length-1])+' statt '+v+'='+soll);
     if(it.answer!==String(soll))o.rechnung.push('Bruchgleichung: answer '+it.answer+' statt '+soll);
     /* Der erste Schritt muss der gemeinsame Nenner sein. */
     const m0=(G.zeilen[0].nach||'').match(/·\s*(\d+)/);
     const kgv=a/((x,y)=>{while(y){[x,y]=[y,x%y];}return x;})(a,c)*c;
     if(!m0||+m0[1]!==kgv)o.rechnung.push('Bruchgleichung: multipliziert mit '+(m0&&m0[1])+' statt '+kgv);
     continue;}

    /* Brueche */
    o.formen['bruch']=(o.formen['bruch']||0)+1;
    const text=zeilen.map(ohne);
    const ggt=(x,y)=>{x=Math.abs(x);y=Math.abs(y);while(y){[x,y]=[y,x%y];}return x||1;};
    if(zeilen.length===1){
     const m=text[0].match(/^(\d+)\/(\d+)([+−])(\d+)\/(\d+)=(\d+)\/(\d+)$/);
     if(!m){o.rechnung.push('Bruch: Zeile nicht lesbar: '+text[0]);continue;}
     const [,a1,b1,op,c1,d1,ez,en]=m;
     if(b1!==d1)o.rechnung.push('Bruch Stufe 1: Nenner verschieden');
     const soll=op==='+'?+a1 + +c1:+a1 - +c1;
     if(+ez!==soll||+en!==+b1)o.rechnung.push('Bruch: '+text[0]+' statt '+soll+'/'+b1);
     if(ggt(soll,+b1)!==1)o.rechnung.push('Bruch: Ergebnis nicht gekürzt: '+soll+'/'+b1);
     if(it.answer!==String(soll)+b1)o.rechnung.push('Bruch: answer '+it.answer);
     continue;}
    const m1=text[0].match(/^(\d+)\/(\d+)([+−])(\d+)\/(\d+)$/);
    const m2=text[1].match(/^=(\d+)\/(\d+)([+−])(\d+)\/(\d+)$/);
    const m3=text[2].match(/^=(\d+)\/(\d+)$/);
    if(!m1||!m2||!m3){o.rechnung.push('Bruch: Zeilen nicht lesbar: '+text.join(' / '));continue;}
    const a1=+m1[1],b1=+m1[2],op=m1[3],c1=+m1[4],d1=+m1[5];
    const n=b1/ggt(b1,d1)*d1;
    if(+m2[2]!==n||+m2[5]!==n)o.rechnung.push('Bruch: Nenner '+m2[2]+'/'+m2[5]+' statt '+n);
    if(+m2[1]!==a1*(n/b1))o.rechnung.push('Bruch: '+a1+'/'+b1+' → '+m2[1]+'/'+n);
    if(+m2[4]!==c1*(n/d1))o.rechnung.push('Bruch: '+c1+'/'+d1+' → '+m2[4]+'/'+n);
    if(m2[3]!==op)o.rechnung.push('Bruch: Rechenzeichen gewechselt');
    const soll=op==='+'?+m2[1]+ +m2[4]:+m2[1]- +m2[4];
    if(+m3[1]!==soll||+m3[2]!==n)o.rechnung.push('Bruch: Summe '+m3[1]+'/'+m3[2]+' statt '+soll+'/'+n);
    if(ggt(soll,n)!==1)o.rechnung.push('Bruch: Ergebnis nicht gekürzt: '+soll+'/'+n);
    if(it.answer!==String(soll)+String(n))o.rechnung.push('Bruch: answer '+it.answer);
   }}
  return o;});

 pruef('drei Themen angemeldet, Klasse 8, Stiftthema',r.fehlt.length===0,r.fehlt.slice(0,4).join(' | '));
 pruef('in den Kapiteln 1b, 1c, 2a und 2d von Mathematik 2',r.kapitel.length===0,r.kapitel.join(' | '));
 pruef('Gitter sauber gebaut',r.gitter.length===0,r.gitter.slice(0,5).join(' | '));
 pruef('jede Aufgabe nennt ihre Rechnung',r.nach.length===0,r.nach.slice(0,4).join(' | '));
 pruef('die Rechnung stimmt, Zwischenzeile eingerechnet',r.rechnung.length===0,r.rechnung.slice(0,5).join(' | '));
 pruef('nur Kästchengitter, 900 Ziehungen',r.typen.stellen===r.zahl&&r.zahl===900,
  r.zahl+' | '+JSON.stringify(r.typen));
 pruef('alle drei Formen kommen vor',
  ['bruch','bruchgleichung','pythagoras'].every(k=>(r.formen[k]||0)>0),JSON.stringify(r.formen));

 /* ---- Die Rechnung steht abgesetzt, und das Gitter passt in die Karte ---- */
 for(const [id,lv,name] of [['m8-bruch-kasten',3,'Brüche'],
                            ['m8-bruchgleichung-kasten',3,'Bruchgleichung'],
                            ['m8-pythagoras-kasten',3,'Pythagoras']]){
  const mass=[];
  for(let k=0;k<6;k++){
   await pg.evaluate(([id,lv])=>{
    stiftGeraetSet('ja');S.lang='de';
    const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'play',diff:'medium',adaptive:false,
     started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
     level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:12,
     retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
    S.run=R;
    const tp=mtopic(id);let it=null;
    for(let n=0;n<40&&!it;n++){const x=genItem(tp,lv,{});if(x&&x.gitter)it=x;}
    const Q=prepare(it,'medium');Q.t0=performance.now();
    R.cur=Q;R.ended=false;renderQuestion(R,Q);},[id,lv]);
   await pg.waitForTimeout(260);
   mass.push(await pg.evaluate(()=>{
    const g=document.querySelector('.zscroll');
    const n=document.querySelector('.znach');
    const karte=g&&(g.closest('.card')||g.parentElement);
    const kr=karte?karte.getBoundingClientRect():null;
    const nr=n?n.getBoundingClientRect():null;
    const st=n?getComputedStyle(n):null;
    return {rollt:g?g.scrollWidth>g.clientWidth+2:null,
     nachDa:!!n,
     randLinks:st?st.borderLeftWidth:null,
     farbeAnders:st?st.color!==getComputedStyle(document.querySelector('.zfix:not(.znach)')).color:null,
     kleiner:st?parseFloat(st.fontSize)<parseFloat(getComputedStyle(document.querySelector('.zfix:not(.znach)')).fontSize):null,
     ausserhalb:(nr&&kr)?Math.round(nr.right-(kr.right-8)):null};}));}
  pruef(name+': das Gitter passt ohne Rollen in die Karte',
   mass.every(m=>m.rollt===false),JSON.stringify(mass.map(m=>m.rollt)));
  pruef(name+': die Rechnung steht hinter einem senkrechten Strich',
   mass.every(m=>m.nachDa&&parseFloat(m.randLinks)>=2),JSON.stringify(mass.map(m=>m.randLinks)));
  pruef(name+': sie ist kleiner und anders gefärbt als die Gleichung',
   mass.every(m=>m.kleiner&&m.farbeAnders));
  pruef(name+': sie steht ganz in der Karte',
   mass.every(m=>m.ausserhalb!==null&&m.ausserhalb<=0),JSON.stringify(mass.map(m=>m.ausserhalb)));
 }

 /* ---- Ein Gitter ausfuellen und vom Spiel urteilen lassen ---- */
 for(const [id,lv,name] of [['m8-bruch-kasten',3,'Brüche'],['m8-pythagoras-kasten',3,'Pythagoras']]){
  const e=await pg.evaluate(([id,lv])=>{
   stiftGeraetSet('ja');S.lang='de';
   const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'play',diff:'medium',adaptive:false,
    started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
    level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:12,
    retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   S.run=R;
   const tp=mtopic(id);let it=null;
   for(let n=0;n<40&&!it;n++){const x=genItem(tp,lv,{});if(x&&x.gitter)it=x;}
   const Q=prepare(it,'medium');Q.t0=performance.now();
   R.cur=Q;R.ended=false;renderQuestion(R,Q);
   const G=it.gitter,soll=[];
   for(const z of G.zeilen){
    if(z.art!=='feld'&&z.art!=='klein')continue;
    for(let i=0;i<G.breite;i++){
     if(z.fix&&z.fix[i]!=null&&z.fix[i]!=='')continue;
     const v=z.z?z.z[i]:undefined;
     if(v===undefined)continue;
     if(z.art==='feld'&&v===null)continue;
     soll.push(v);}}
   return soll;},[id,lv]);
  await pg.waitForTimeout(250);
  const g=await pg.evaluate(soll=>{
   const k=[...document.querySelectorAll('.zbox')];
   if(k.length!==soll.length)return {n:k.length,soll:soll.length};
   const taste=z=>[...document.querySelectorAll('.keypad .key')].find(x=>x.textContent.trim()===String(z));
   k.forEach((el,i)=>{el.focus();const t=taste(soll[i]);if(t)t.click();});
   const pb=[...document.querySelectorAll('button')].find(x=>/^(Prüfen|Check|Vérifier)/.test(x.textContent.trim()));
   if(pb)pb.click();
   return {n:k.length,soll:soll.length,knopf:!!pb};},e);
  await pg.waitForTimeout(400);
  const rot=await pg.evaluate(()=>document.querySelectorAll('.zbox.bad').length);
  pruef(name+': so viele Kästchen am Schirm wie im Gitter',g.n===g.soll,g.n+' / '+g.soll);
  pruef(name+': die richtige Eingabe wird angenommen',rot===0,'rot: '+rot);
 }

 pruef('keine Seitenfehler',seitenfehler.length===0,seitenfehler.slice(0,3).join(' | '));
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  — '+x:''));
 const schlecht=aus.filter(a=>a[0]==='FAIL').length;
 console.log(schlecht?('FEHLER: '+schlecht+' von '+aus.length):('alle '+aus.length+' Pruefungen bestanden'));
 await b.close();srv.close();process.exit(schlecht?1:0);})();
