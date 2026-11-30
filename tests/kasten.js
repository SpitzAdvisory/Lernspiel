/* Gleichungen und Terme im Kaestchengitter.

   Urs am 30.11.2026: Gleichungen und Algebra sollen mit dem Stift in
   Kaestchen geschrieben werden, nicht am Telefon und nicht am Rechner.

   Geprueft wird die Mathematik, nicht die Darstellung: die gedruckte
   erste Zeile wird zurueckgelesen, die Gleichung daraus selbst geloest
   und mit den Kaestchen verglichen - samt Zwischenzeile. Ein Gitter,
   das man gegen seine eigene Antwort haelt, prueft nichts.

   Dazu die Sperre: ohne Stift am Geraet darf keines der beiden Themen
   im Vorrat erscheinen. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/katest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1180,height:900}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,140)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={fehlt:[],gitter:[],rechnung:[],sperre:[],kapitel:[],hinweis:[],
           typen:{},zahl:0,ergZeilen:{},formen:{}};
  const IDS=['m7-gleichung-kasten','m7-term-kasten'];

  /* ---- angemeldet, Klasse 7, als Stiftthema ---- */
  for(const id of IDS){
   const tp=MT.find(t=>t.id===id);
   if(!tp){o.fehlt.push('Thema fehlt: '+id);continue;}
   if(tp.y!==7)o.fehlt.push(id+': Klasse '+tp.y);
   if(tp.n.length!==3||tp.c.length!==3)o.fehlt.push(id+': nicht drei Sprachen');
   if(STIFTTHEMEN.indexOf(id)<0)o.fehlt.push(id+': nicht in STIFTTHEMEN');}

  /* ---- in den Kapiteln 8a und 8b von Mathematik 1 ---- */
  for(const [kap,quelle] of [['lmv1-8b','m7-gleichung-kasten'],['lmv1-8a','m7-term-kasten']]){
   const tp=MT.find(t=>t.id===kap);
   if(!tp){o.kapitel.push('Kapitel fehlt: '+kap);continue;}
   /* Das Kapitel zieht aus seinen Quellen; 400 Zuege muessen die neue
      Quelle treffen, sonst steht sie nicht darin. */
   let da=false;
   for(let k=0;k<400&&!da;k++){
    try{const it=tp.g(3,{});if(it&&it.type==='stellen')da=true;}catch(e){}}
   if(!da)o.kapitel.push(kap+' zieht nicht aus '+quelle);}

  /* ---- Hinweis in allen drei Sprachen ---- */
  for(const lang of ['de','en','fr']){
   const alt=S.lang;S.lang=lang;
   const tp=MT.find(t=>t.id==='m7-gleichung-kasten');
   const it=tp.g(1,{});
   const k=hinweisSchluessel(it);
   if(k!=='hint_stellenGleichung')o.hinweis.push(lang+': Schlüssel '+k);
   const txt=t(k);
   if(!txt||/^hint_/.test(txt))o.hinweis.push(lang+': kein Text');
   S.lang=alt;}

  /* ---- die Sperre ohne Stift ---- */
  const altStift=stiftGeraetGet();
  stiftGeraetSet('nein');
  const ohne=genTopics(MATH_GAME).map(x=>x.id);
  for(const id of IDS)if(ohne.indexOf(id)>=0)o.sperre.push('ohne Stift noch im Vorrat: '+id);
  stiftGeraetSet('ja');
  const mit=genTopics(MATH_GAME).map(x=>x.id);
  for(const id of IDS)if(mit.indexOf(id)<0)o.sperre.push('mit Stift nicht im Vorrat: '+id);
  /* Rechenart «schriftlich» darf jetzt auch Gleichungen bringen. */
  const nurGitter=rechenVorrat(MT.filter(x=>x.y===7),'schriftlich',MATH_GAME).map(x=>x.id);
  for(const id of IDS)if(nurGitter.indexOf(id)<0)o.sperre.push('«schriftlich» ohne '+id);
  stiftGeraetSet(altStift);

  /* ---- Gitter und Rechnung ---- */
  const bildVon=G=>G.zeilen.map(z=>z.art==='strich'?null:
   (z.fix||[]).map((f,i)=>f!==undefined?f:(z.z[i]!==undefined?'#':' ')).join(''))
   .filter(x=>x!==null);
  /* Die Zeile als Text, Kaestchen durch ihre Soll-Ziffer ersetzt. */
  const voll=z=>(z.fix||[]).map((f,i)=>f!==undefined?f:(z.z[i]!==undefined?String(z.z[i]):'')).join('');

  for(const id of IDS){
   const tp=MT.find(t=>t.id===id);if(!tp)continue;
   for(const lv of [1,2,3]){
    for(let k=0;k<120;k++){
     let it=null;
     try{it=tp.g(lv,{});}catch(e){o.rechnung.push(id+' lv'+lv+': '+e.message);break;}
     if(!it){o.rechnung.push(id+' lv'+lv+': kein Item');break;}
     o.zahl++;o.typen[it.type]=(o.typen[it.type]||0)+1;
     if(it.type!=='stellen'){o.gitter.push(id+': Typ '+it.type);continue;}
     const G=it.gitter;
     if(G.op!=='gl')o.gitter.push(id+': op '+G.op);
     if(G.kopf)o.gitter.push(id+': Stellenkopf eingeschaltet');
     if(!Array.isArray(G.stellen)||G.stellen.some(x=>x!==null))
      o.gitter.push(id+': Stellenwerte gesetzt');
     for(const z of G.zeilen){
      if(z.art==='strich')continue;
      if(z.art!=='feld')o.gitter.push(id+': Zeilenart '+z.art);
      if(z.fix.length!==G.breite||z.z.length!==G.breite)o.gitter.push(id+': Zeilenbreite');
      for(let i=0;i<G.breite;i++){
       if(z.fix[i]!==undefined&&z.z[i]!==undefined)o.gitter.push(id+': Spalte '+i+' doppelt');
       const v=z.z[i];
       if(v!==undefined&&(!Number.isInteger(v)||v<0||v>9))o.gitter.push(id+': Kästchen '+v);}}
     const erg=G.zeilen.filter(z=>z.erg);
     if(erg.length!==1){o.gitter.push(id+': '+erg.length+' Ergebniszeilen');continue;}
     const ziffern=erg[0].z.filter(v=>v!==undefined).join('');
     if(ziffern!==it.answer)o.gitter.push(id+': Ergebniszeile «'+ziffern+'» statt «'+it.answer+'»');
     if(!it.explanation)o.gitter.push(id+': ohne Erklärung');
     o.ergZeilen['lv'+lv]=(o.ergZeilen['lv'+lv]||0)+1;

     /* ---- jetzt die Mathematik ---- */
     const zeilen=G.zeilen.filter(z=>z.art!=='strich').map(voll);
     const erste=zeilen[0].replace(/\s+/g,'');
     const letzte=voll(erg[0]).replace(/\s+/g,'');

     if(id==='m7-gleichung-kasten'){
      o.formen['gleichung']=(o.formen['gleichung']||0)+1;
      /* a·v+b=c   |   a(v+b)=c   |   a(v+b)±c=d */
      let m,soll=null,zwischen=[];
      if((m=erste.match(/^(\d+)([xy])\+(\d+)=(\d+)$/))){
       const a=+m[1],b=+m[3],c=+m[4];
       if((c-b)%a!==0){o.rechnung.push('lv'+lv+' nicht ganzzahlig: '+erste);continue;}
       soll=(c-b)/a; zwischen=[m[1]+m[2]+'='+(c-b)];
      }else if((m=erste.match(/^(\d+)\(([xy])\+(\d+)\)=(\d+)$/))){
       const a=+m[1],b=+m[3],c=+m[4];
       if(c%a!==0){o.rechnung.push('lv'+lv+' nicht ganzzahlig: '+erste);continue;}
       soll=c/a-b; zwischen=[m[2]+'+'+m[3]+'='+(c/a)];
      }else if((m=erste.match(/^(\d+)\(([xy])\+(\d+)\)([+−])(\d+)=(\d+)$/))){
       const a=+m[1],b=+m[3],c=+m[5],d=+m[6];
       const as=m[4]==='+'?d-c:d+c;
       if(as%a!==0){o.rechnung.push('lv'+lv+' nicht ganzzahlig: '+erste);continue;}
       soll=as/a-b; zwischen=[m[1]+'('+m[2]+'+'+m[3]+')='+as, m[2]+'+'+m[3]+'='+(as/a)];
      }else{o.rechnung.push('lv'+lv+' Form unbekannt: '+erste);continue;}
      const v=erste.match(/[xy]/)[0];
      if(letzte!==v+'='+soll)
       o.rechnung.push('lv'+lv+' «'+erste+'»: '+letzte+' statt '+v+'='+soll);
      if(soll<1)o.rechnung.push('lv'+lv+' Lösung '+soll+' bei «'+erste+'»');
      /* Jede Zwischenzeile muss dastehen und stimmen. */
      const mitte=zeilen.slice(1,-1).map(x=>x.replace(/\s+/g,'')).filter(x=>x&&!/^[+−:]/.test(x));
      for(const z of zwischen)if(mitte.indexOf(z)<0)
       o.rechnung.push('lv'+lv+' Zwischenzeile fehlt: '+z+' bei «'+erste+'» ['+mitte.join(' / ')+']');
      continue;}

     /* Terme: drei Formen */
     let m2;
     if((m2=letzte.match(/^(\d+)([abxy])\+(\d+)\2−(\d+)\2=(\d+)\2$/))){
      o.formen['zusammenfassen']=(o.formen['zusammenfassen']||0)+1;
      const soll=+m2[1]+ +m2[3]- +m2[4];
      if(+m2[5]!==soll)o.rechnung.push('zusammenfassen: '+letzte+' statt '+soll);
      if(soll<1)o.rechnung.push('zusammenfassen: Ergebnis '+soll);
     }else if((m2=letzte.match(/^(\d+)\(([abxy])\+(\d+)\)=(\d+)\2\+(\d+)$/))){
      o.formen['ausmultiplizieren']=(o.formen['ausmultiplizieren']||0)+1;
      if(+m2[4]!==+m2[1])o.rechnung.push('ausmultiplizieren: Faktor '+m2[4]+' statt '+m2[1]);
      if(+m2[5]!==+m2[1]*+m2[3])o.rechnung.push('ausmultiplizieren: '+letzte);
     }else if((m2=letzte.match(/^(\d+)([abxy])\+(\d+)([abxy])=(\d+)\((\d+)\2\+(\d+)\4\)$/))){
      o.formen['ausklammern']=(o.formen['ausklammern']||0)+1;
      const p=+m2[1],q=+m2[3],g=+m2[5],p1=+m2[6],q1=+m2[7];
      if(g*p1!==p||g*q1!==q)o.rechnung.push('ausklammern: '+letzte);
      /* Der ausgeklammerte Faktor muss der groesste gemeinsame sein -
         sonst ist die richtige Antwort des Kindes falsch. */
      if(g!==gcd(p,q))o.rechnung.push('ausklammern: '+g+' ist nicht ggT('+p+','+q+')='+gcd(p,q));
      if(m2[2]===m2[4])o.rechnung.push('ausklammern: zweimal derselbe Buchstabe');
     }else o.rechnung.push('Termform unbekannt: '+letzte);
    }}}
  return o;});

 pruef('beide Themen angemeldet, Klasse 7, Stiftthema',r.fehlt.length===0,r.fehlt.slice(0,4).join(' | '));
 pruef('in den Kapiteln 8a und 8b von Mathematik 1',r.kapitel.length===0,r.kapitel.join(' | '));
 pruef('Hinweis in allen drei Sprachen',r.hinweis.length===0,r.hinweis.slice(0,3).join(' | '));
 pruef('ohne Stift gesperrt, mit Stift da, «schriftlich» dabei',r.sperre.length===0,r.sperre.slice(0,4).join(' | '));
 pruef('Gitter sauber gebaut',r.gitter.length===0,r.gitter.slice(0,5).join(' | '));
 pruef('die Rechnung stimmt, Zwischenzeile eingerechnet',r.rechnung.length===0,r.rechnung.slice(0,5).join(' | '));
 pruef('nur Kästchengitter, 720 Ziehungen',r.typen.stellen===r.zahl&&r.zahl===720,
  r.zahl+' | '+JSON.stringify(r.typen));
 pruef('alle vier Formen kommen vor',
  ['gleichung','zusammenfassen','ausmultiplizieren','ausklammern'].every(k=>(r.formen[k]||0)>0),
  JSON.stringify(r.formen));
 pruef('keine Seitenfehler',seitenfehler.length===0,seitenfehler.slice(0,3).join(' | '));

 /* ---- Die Rechnung am Rand ist als Rechnung erkennbar und von der
        Gleichung wie von den Kaestchen sichtbar getrennt. ---- */
 {
  await pg.evaluate(()=>{
   stiftGeraetSet('ja');S.lang='de';
   const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'play',diff:'medium',adaptive:false,
    started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
    level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:12,
    retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   S.run=R;
   const tp=mtopic('m7-gleichung-kasten');let it=null;
   for(let n=0;n<40&&!it;n++){const x=genItem(tp,3,{});if(x&&x.gitter)it=x;}
   const Q=prepare(it,'medium');Q.t0=performance.now();
   R.cur=Q;R.ended=false;renderQuestion(R,Q);});
  await pg.waitForTimeout(300);
  const m=await pg.evaluate(()=>{
   const n=document.querySelector('.znach');
   const andere=[...document.querySelectorAll('.zfix')].filter(x=>!x.classList.contains('znach'))[0];
   const kaesten=[...document.querySelectorAll('.zbox')];
   if(!n||!andere)return null;
   const sn=getComputedStyle(n), sa=getComputedStyle(andere);
   const nr=n.getBoundingClientRect();
   const rechts=Math.max.apply(null,kaesten.map(k=>k.getBoundingClientRect().right));
   const g=document.querySelector('.zscroll');
   const karte=g&&(g.closest('.card')||g.parentElement);
   return {rand:parseFloat(sn.borderLeftWidth),
    farbeAnders:sn.color!==sa.color,
    kleiner:parseFloat(sn.fontSize)<parseFloat(sa.fontSize),
    abstand:Math.round(nr.left-rechts),
    rollt:g?g.scrollWidth>g.clientWidth+2:null,
    drin:karte?nr.right<=karte.getBoundingClientRect().right:null};});
  pruef('die Rechnung steht hinter einem senkrechten Strich',!!m&&m.rand>=2,m&&m.rand);
  pruef('sie ist kleiner und anders gefärbt als die Gleichung',!!m&&m.farbeAnders&&m.kleiner);
  pruef('sie hat Abstand zu den Kästchen',!!m&&m.abstand>=10,m&&m.abstand);
  pruef('das Gitter passt in die Karte',!!m&&m.rollt===false&&m.drin===true,
   m&&JSON.stringify([m.rollt,m.drin]));
 }

 /* ---- Ein Gitter wirklich ausfuellen und vom Spiel urteilen lassen.
        Erst das zeigt, dass die Reihenfolge der Kaestchen am Schirm
        dieselbe ist wie die im Gitter. ---- */
 for(const [id,lv,name] of [['m7-gleichung-kasten',3,'Gleichung'],['m7-term-kasten',3,'Term']]){
  const e=await pg.evaluate(([id,lv])=>{
   const o={};
   stiftGeraetSet('ja');S.lang='de';
   const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'play',diff:'medium',adaptive:false,
    started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
    level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:12,
    retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   S.run=R;
   const tp=mtopic(id);let it=null;
   for(let k=0;k<40&&!it;k++){const x=genItem(tp,lv,{});if(x&&x.gitter)it=x;}
   const Q=prepare(it,'medium');Q.t0=performance.now();
   R.cur=Q;R.ended=false;renderQuestion(R,Q);
   const G=it.gitter;
   const soll=[];
   for(const z of G.zeilen){
    if(z.art!=='feld'&&z.art!=='klein')continue;
    for(let i=0;i<G.breite;i++){
     if(z.fix&&z.fix[i]!=null&&z.fix[i]!=='')continue;
     const v=z.z?z.z[i]:undefined;
     if(v===undefined)continue;
     if(z.art==='feld'&&v===null)continue;
     soll.push(v);}}
   o.soll=soll;o.antwort=it.answer;
   return o;},[id,lv]);
  await pg.waitForTimeout(250);
  const gefuellt=await pg.evaluate(soll=>{
   const kaesten=[...document.querySelectorAll('.zbox')];
   if(kaesten.length!==soll.length)return {n:kaesten.length,soll:soll.length};
   const taste=z=>[...document.querySelectorAll('.keypad .key')].find(k=>k.textContent.trim()===String(z));
   kaesten.forEach((el,k)=>{el.focus();const tt=taste(soll[k]);if(tt)tt.click();});
   const pb=[...document.querySelectorAll('button')].find(b=>/^(Prüfen|Check|Vérifier)/.test(b.textContent.trim()));
   if(pb)pb.click();
   return {n:kaesten.length,soll:soll.length,knopf:!!pb};},e.soll);
  await pg.waitForTimeout(400);
  const rot=await pg.evaluate(()=>document.querySelectorAll('.zbox.bad').length);
  pruef(name+': so viele Kästchen am Schirm wie im Gitter',
   gefuellt.n===gefuellt.soll,gefuellt.n+' / '+gefuellt.soll);
  pruef(name+': Prüfen-Knopf da',!!gefuellt.knopf);
  pruef(name+': die richtige Eingabe wird angenommen',rot===0,'rot: '+rot);
 }

 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  — '+x:''));
 const schlecht=aus.filter(a=>a[0]==='FAIL').length;
 console.log(schlecht?('FEHLER: '+schlecht+' von '+aus.length):('alle '+aus.length+' Pruefungen bestanden'));
 await b.close();srv.close();process.exit(schlecht?1:0);})();
