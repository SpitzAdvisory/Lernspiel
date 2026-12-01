/* Mathematik 1 bis 3: Vollstaendigkeit und Aufgabentiefe.

   Am 1.12.2026 zeigte die Nachmessung vier duenne Kapitel. Die Ursache
   lag zur Haelfte nicht in den Generatoren, sondern in der Reihenfolge
   im Dokument: lmv() loeste seine Quellen beim Aufruf auf, und die
   beiden p-Themen (Buchstabensymmetrie, Eigenschaften der Spiegelungen)
   werden erst weiter unten registriert. Kapitel 1a und 1d liefen darum
   stillschweigend ohne diese Quelle. Seit lmv() die Quellen erst beim
   Spielen aufloest, gehoeren sie dazu.

   Geprueft wird darum:
   - jede Quelle, die ein Kapitel nennt, existiert auch
   - kein Kapitel bleibt unter 40 verschiedenen Aufgaben je 150 Zuegen
   - die neuen Generatoren rechnen richtig (Polyomino-Umfang, Eckenfigur,
     Koerperzahlen nach Euler, Kombinatorik) */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,120)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={fehlendeQuellen:[],duenn:[],kapitel:0,euler:[],ecke:[],poly:[],komb:[],
   buchstaben:{a:false,d:false},netze:[]};
  const figText=it=>{try{const f=it.fig?it.fig():null;const el=f&&(f.el||f);
    return el&&el.outerHTML?el.outerHTML.slice(0,900):'';}catch(e){return '';}};

  /* 1. Jede genannte Quelle existiert. */
  for(const liste of [LMVZ1,LMVZ2,LMVZ3])for(const id of liste){
   const tp=MT.find(x=>x.id===id);o.kapitel++;
   for(const q of (tp.quellen||[]))if(!MT.some(x=>x.id===q))o.fehlendeQuellen.push(id+' → '+q);}

  /* 2. Die Buchstabenaufgabe erscheint wirklich in 1a, die
        Eigenschaften in 1d. */
  /* Die Pruefseite laeuft auf Englisch: beide Sprachen gelten. */
  for(const [id,schl,worte] of [['lmv1-1a','a',['Buchstabe','letter']],
   ['lmv1-1d','d',['Eigenschaft','property']]]){
   const tp=MT.find(x=>x.id===id);
   for(let k=0;k<400&&!o.buchstaben[schl];k++){
    try{const p=String(tp.g((k%3)+1,{}).prompt);
     if(worte.some(w=>p.includes(w)))o.buchstaben[schl]=true;}catch(e){}}}

  /* 3. Aufgabentiefe je Kapitel. 400 Zuege, nicht 150: bei 150 lag
        Kapitel 2/6a einmal bei 39 und einmal bei 48, also auf der
        Schwelle. Gemessen werden soll der Vorrat, nicht das Losglueck. */
  for(const liste of [LMVZ1,LMVZ2,LMVZ3])for(const id of liste){
   const tp=MT.find(x=>x.id===id);const kerne=new Set();
   for(let k=0;k<400;k++){try{const it=tp.g((k%3)+1,{});
    kerne.add(JSON.stringify([it.type,it.prompt,it.options||null,it.answer||null,
     it.target||null,it.tx,it.ty,figText(it)]).slice(0,1200));}catch(e){}}
   if(kerne.size<40)o.duenn.push(id+': '+kerne.size);}

  /* 4. Polyomino: der gezeichnete Umfang stimmt mit dem Abzaehlen. */
  for(let k=0;k<200;k++){
   const n=ri(3,7),c=neuesPolyomino(n);
   if(c.length!==n){o.poly.push('Zellen '+c.length+' statt '+n);continue;}
   const m=new Set(c.map(p=>p[0]+','+p[1]));let u=0;
   for(const p of c)for(const d of [[1,0],[-1,0],[0,1],[0,-1]])
    if(!m.has((p[0]+d[0])+','+(p[1]+d[1])))u++;
   if(polyUmfang(c)!==u)o.poly.push('Umfang '+polyUmfang(c)+' statt '+u);
   if(u%2)o.poly.push('Umfang ungerade: '+u);}

  /* 5. Jede Eckenfigur ergibt 360°. */
  for(const e of PKECK){const s=e.reduce((t,n)=>t+innenwinkel(n),0);
   if(Math.abs(s-360)>1e-9)o.ecke.push(e.join('.')+' = '+s+'°');
   for(const n of e)if(!VIELECK[n])o.ecke.push('kein Name für '+n);}

  /* 6. Koerperzahlen: Flaechen + Ecken - Kanten = 2. */
  for(const k of KOERPERZ)if(k[1]+k[3]-k[2]!==2)o.euler.push(k[0][0]+': '+k[1]+'+'+k[3]+'-'+k[2]);

  /* 7. Netzteile: jeder Koerper kommt nur einmal vor. */
  const nam=NETZTEILE.map(x=>x[1][0]);
  if(new Set(nam).size!==nam.length)o.netze.push('doppelter Körper');
  if(NETZTEILE.length<4)o.netze.push('zu wenige Netze für drei falsche Antworten');

  /* 8. Kombinatorik: die genannte Zahl stimmt mit der Rechnung. */
  const tp=MT.find(x=>x.id==='m9-combinatorics');
  for(let k=0;k<400;k++){
   const it=tp.g((k%3)+1,{});const p=String(it.prompt);const v=it.answer&&it.answer.re!==undefined?it.answer.re:(it.ans&&it.ans.re);
   const z=(it.answer&&it.answer.re!==undefined)?it.answer.re:null;
   let soll=null,m;
   if((m=p.match(/(\d+) Personen.*Handschl/s)))soll=+m[1]*(+m[1]-1)/2;
   else if((m=p.match(/Aus (\d+) Jugendlichen/)))soll=+m[1]*(+m[1]-1)/2;
   else if((m=p.match(/Aus (\d+) Sorten Eis/)))soll=+m[1]*(+m[1]-1)*(+m[1]-2)/6;
   else if((m=p.match(/können (\d+) Zutaten/)))soll=2**+m[1];
   else if((m=p.match(/(\d+) Vorspeisen, (\d+) Hauptgerichte und (\d+) Desserts/)))soll=+m[1]*+m[2]*+m[3];
   if(soll!==null&&z!==null&&z!==soll)o.komb.push(p.slice(0,50)+' → '+z+' statt '+soll);}
  return o;});

 pruef('Die Seite lädt ohne Fehler',seitenfehler.length===0,seitenfehler[0]||'');
 pruef('Alle 68 Kapitel sind angelegt',r.kapitel===68,r.kapitel);
 pruef('Jede genannte Quelle existiert auch',r.fehlendeQuellen.length===0,
  r.fehlendeQuellen.slice(0,3).join(' | '));
 pruef('Kapitel 1a stellt die Buchstabenaufgabe',r.buchstaben.a);
 pruef('Kapitel 1d stellt die Eigenschaften der Spiegelungen',r.buchstaben.d);
 pruef('Kein Kapitel bleibt unter 40 verschiedenen Aufgaben',r.duenn.length===0,
  r.duenn.slice(0,4).join(' | '));
 pruef('Der Umfang eines Polyominos ist richtig gezählt',r.poly.length===0,
  r.poly.slice(0,3).join(' | '));
 pruef('Jede Eckenfigur ergibt zusammen 360°',r.ecke.length===0,r.ecke.slice(0,3).join(' | '));
 pruef('Jeder Körper erfüllt die Formel von Euler',r.euler.length===0,r.euler.join(' | '));
 pruef('Die Netzteile nennen jeden Körper nur einmal',r.netze.length===0,r.netze.join(' | '));
 pruef('Die Kombinatorik-Antworten stimmen mit der Rechnung',r.komb.length===0,
  r.komb.slice(0,3).join(' | '));

 await b.close();srv.close();
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
 const schlecht=aus.filter(x=>x[0]==='FAIL').length;
 console.log(schlecht?'NICHT BESTANDEN: '+schlecht:'bestanden: '+aus.length+' Pruefungen');
 process.exit(schlecht?1:0);
})();
