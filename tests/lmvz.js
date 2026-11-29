/* Die drei Themenbuecher LMVZ Mathematik 1 bis 3.

   Ein Kapitel traegt keine eigenen Aufgaben: es nennt Generatoren und
   waehlt bei jedem Aufruf einen davon. Geprueft wird darum zweierlei -
   dass jedes Kapitel wirklich Aufgaben liefert, und dass die fuenf neu
   gebauten Generatoren saubere Antworten und richtige Zeichnungen
   liefern.

   Am 29.11.2026 fanden sich so zwei Fehler, die beim Lesen des Codes
   nicht aufgefallen waren: ein Windrad mit sieben Fluegeln verlangte als
   Antwort 51,43°, und die Thales-Zeichnung zeigte 60°, wo der Text 30°
   sagte. Beide stehen unten als eigene Pruefung. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
const NEU=['lm-drehsym','lm-ansichten','lm-thales','lm-streckung','lm-folgen',
 'lm-koerper','lm-waehrung','lm-kredit','lm-schatten','lm-parkett'];
/* Geld darf Rappen tragen, alles andere nicht. */
const GELD=['lm-waehrung','lm-kredit'];

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,120)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(({NEUE,GELD})=>{
  const o={buecher:{},fehler:[],krumm:[],ohneBild:[],winkel:[],breit:[],klein:[],parkett:[],euler:[]};
  /* Die Koerperzahlen sind die Grundlage des Kapitels: jede einzelne muss
     die Formel von Euler erfuellen, sonst lehrt das Spiel Unsinn. */
  for(const k of KOERPER.concat([KBALL]))if(k.e-k.k+k.f!==2)o.euler.push(k.de+': '+(k.e-k.k+k.f));
  if(KOERPER.filter(x=>x.pl).length!==5)
   o.euler.push('regelmässige Körper: '+KOERPER.filter(x=>x.pl).length+' statt 5');
  for(const [nm,L] of [['1',LMVZ1],['2',LMVZ2],['3',LMVZ3]])o.buecher[nm]=L.length;

  /* Jedes Kapitel liefert auf jeder Stufe eine Aufgabe mit Fragetext. */
  for(const id of [...LMVZ1,...LMVZ2,...LMVZ3]){
   const tp=MT.find(x=>x.id===id);
   if(!tp){o.fehler.push(id+': Thema fehlt');continue;}
   if(!/^\d/.test(tp.n[0]))o.fehler.push(id+': Name ohne Kapitelnummer: '+tp.n[0]);
   for(const lv of [1,2,3]){
    let it;try{it=tp.g(lv,{});}catch(e){o.fehler.push(id+' lv'+lv+': '+e.message);continue;}
    if(!it||!it.prompt)o.fehler.push(id+' lv'+lv+': keine Aufgabe');}}

  /* Die fuenf neuen Generatoren: ganze Zahlen als Antwort, keine
     doppelten Auswahlmoeglichkeiten, und ein Bild, das sich zeichnen
     laesst. 40 Durchgaenge je Stufe, damit der Zufall ausgereizt ist. */
  for(const id of NEUE){
   const tp=MT.find(x=>x.id===id);
   if(!tp){o.fehler.push(id+': fehlt');continue;}
   for(const lv of [1,2,3])for(let k=0;k<40;k++){
    let it;try{it=tp.g(lv,{});}catch(e){o.fehler.push(id+' lv'+lv+': '+e.message);break;}
    if(it.type==='num'){
     const v=it.ans&&it.ans.re;
     const rappen=GELD.indexOf(id)>=0;
     if(!Number.isFinite(v))o.krumm.push(id+' lv'+lv+': '+v);
     else if(rappen?Math.abs(v*100-Math.round(v*100))>1e-6:!Number.isInteger(v))
      o.krumm.push(id+' lv'+lv+': '+v);}
    /* Parkettieren koennen allein nur Dreieck, Viereck und Sechseck. */
    if(id==='lm-parkett'&&it.type==='single'&&it.options){
     const g=it.options[it.correct[0]];
     if(!/Dreieck|Viereck|Sechseck|triangle|square|carré|hexagon/.test(g))o.parkett.push(g);}
    if(it.type==='single'&&new Set(it.options).size!==it.options.length)
     o.fehler.push(id+' lv'+lv+': doppelte Option');
    if(it.fig){let e;try{e=it.fig();}catch(x){o.ohneBild.push(id+': '+x.message);continue;}
     if(!e||!e.tagName){o.ohneBild.push(id+': leer');continue;}
     const vb=(e.getAttribute('viewBox')||'').split(/\s+/).map(Number);
     document.body.appendChild(e);
     for(const t of e.querySelectorAll('text')){
      const gr=parseFloat(t.getAttribute('font-size')||'0');
      if(gr*390/vb[2]<11)o.klein.push(id+': '+gr);}
     /* Nichts darf ueber den Rahmen hinausragen. */
     for(const c of e.querySelectorAll('circle')){
      const cy=+c.getAttribute('cy'),rr=+c.getAttribute('r');
      if(cy+rr>vb[3]+0.5||cy-rr<-0.5)o.breit.push(id+': Kreis bis '+(cy+rr)+' von '+vb[3]);}
     e.remove();}}}

  /* Thales: der gezeichnete Winkel bei A muss dem Text entsprechen, und
     bei C muss ein rechter Winkel stehen. */
  const wink=(P,Q,R)=>{const u=[Q[0]-P[0],Q[1]-P[1]],v=[R[0]-P[0],R[1]-P[1]];
   return Math.acos((u[0]*v[0]+u[1]*v[1])/Math.hypot(u[0],u[1])/Math.hypot(v[0],v[1]))*180/Math.PI;};
  for(const a of [20,35,50,70]){
   const e=figThales(a);document.body.appendChild(e);
   const p=[...e.querySelectorAll('circle')].filter(c=>+c.getAttribute('r')<6)
    .map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy')]);
   e.remove();
   /* Mittelpunkt, A, B, C - A und B liegen auf gleicher Hoehe wie M. */
   if(p.length<4){o.winkel.push(a+'°: nur '+p.length+' Punkte');continue;}
   const yM=p[0][1];
   const auf=p.filter(q=>Math.abs(q[1]-yM)<1).sort((x,y)=>x[0]-y[0]);
   const C=p.find(q=>Math.abs(q[1]-yM)>=1);
   if(!C||auf.length<3){o.winkel.push(a+'°: Punkte nicht erkannt');continue;}
   const A=auf[0],B=auf[auf.length-1];
   o.winkel.push({soll:a,A:+wink(A,B,C).toFixed(1),C:+wink(C,A,B).toFixed(1)});}
  return o;},{NEUE:NEU,GELD});

 pruef('Die Seite lädt ohne Fehler',seitenfehler.length===0,seitenfehler[0]||'');
 pruef('Buch 1 trägt seine Kapitel',r.buecher['1']>=23,r.buecher['1']);
 pruef('Buch 2 trägt seine Kapitel',r.buecher['2']>=23,r.buecher['2']);
 pruef('Buch 3 trägt seine Kapitel',r.buecher['3']>=21,r.buecher['3']);
 pruef('Jeder Körper erfüllt die Formel von Euler',r.euler.length===0,r.euler.join(' | '));
 pruef('Nur Dreieck, Viereck und Sechseck parkettieren allein',
  r.parkett.length===0,[...new Set(r.parkett)].join(', '));
 pruef('Jedes Kapitel liefert auf jeder Stufe eine Aufgabe',
  r.fehler.length===0,r.fehler.slice(0,3).join(' | '));
 pruef('Die neuen Generatoren antworten mit sauberen Zahlen',
  r.krumm.length===0,r.krumm.slice(0,3).join(' | '));
 pruef('Jede Zeichnung lässt sich zeichnen',r.ohneBild.length===0,r.ohneBild.slice(0,2).join(' | '));
 pruef('Keine Zeichnung ragt über ihren Rahmen hinaus',r.breit.length===0,r.breit.slice(0,2).join(' | '));
 pruef('Jede Beschriftung ist auf dem iPhone lesbar',r.klein.length===0,r.klein.slice(0,2).join(' | '));
 const w=r.winkel.filter(x=>typeof x==='object');
 pruef('Die Thales-Zeichnung zeigt den Winkel, den der Text nennt',
  w.length===4&&w.every(x=>Math.abs(x.A-x.soll)<0.5),
  w.map(x=>x.soll+'→'+x.A).join(', '));
 pruef('Bei C steht in der Thales-Zeichnung ein rechter Winkel',
  w.length===4&&w.every(x=>Math.abs(x.C-90)<0.5),w.map(x=>x.C).join(', '));

 await b.close();srv.close();
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
 const schlecht=aus.filter(x=>x[0]==='FAIL').length;
 console.log(schlecht?'NICHT BESTANDEN: '+schlecht:'bestanden: '+aus.length+' Pruefungen');
 process.exit(schlecht?1:0);
})();
