/* Kürbisnacht: der Geisterfürst muss erreichbar sein.

   Johannes hat ihn auf seiner Stufe nie gesehen. Zwei Gruende standen
   dahinter: die noetige Zahl geloester Geister wuchs schneller als die
   Mittel, und waehrend des Zweikampfs liefen die uebrigen Geister
   weiter auf die Kuerbisse zu, so dass die Herzen vor dem Fuersten
   aufgebraucht waren. Geprueft wird beides, dazu ein Durchgang, den
   ein Spieler mit ruhiger Hand gewinnt. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/fuersttest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1000,height:900}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof SPIELE!=='undefined');

 const zahlen=await pg.evaluate(()=>{
  const sp=SPIELE.find(x=>x.id==='geister');
  return [1,2,3,4,5].map(st=>sp.ziel(st).n);
 });
 pruef('Die noetige Zahl waechst in Zweierschritten',
  JSON.stringify(zahlen)==='[6,8,10,12,14]',JSON.stringify(zahlen));

 /* Der Fuerst verschlingt beim Erscheinen, was noch unterwegs ist. */
 const schluck=await pg.evaluate(async()=>{
  const sp=SPIELE.find(x=>x.id==='geister');
  const platz=document.createElement('div');platz.className='spielplatz';
  document.body.appendChild(platz);
  const F=sp.bau(platz,{stufe:3,ziel:2,fertig:()=>{}});
  let vorher=0,nachher=null,schutz=0;
  while(nachher===null&&schutz++<4000){
   await new Promise(r=>requestAnimationFrame(r));
   const z=F.zustand();
   if(!z.boss){vorher=Math.max(vorher,z.geister.length);
    if(z.geister.length){const g=z.geister.reduce((a,x)=>(a&&a.y>x.y)?a:x,null);F.zug(g.x,g.y);}
   }else nachher={geister:z.geister.length,fuerst:z.fuerst,hoechstensVorher:vorher};
  }
  F.ende();platz.remove();
  return nachher;
 });
 pruef('Beim Erscheinen ist das Feld leer',schluck&&schluck.geister===0,
   schluck?('vorher bis zu '+schluck.hoechstensVorher+', danach '+schluck.geister):'nicht erreicht');
 pruef('Die Lage des Fürsten steht im Zustand',
   !!(schluck&&schluck.fuerst&&typeof schluck.fuerst.x==='number'));

 /* Ein Durchgang mit ruhiger Hand: das Licht folgt dem untersten
    Geist, im Zweikampf dem Fuersten. Stufe 1 und Stufe 3, die beiden
    Stufen, auf denen die Kinder heute stehen. */
 for(const st of [1,3]){
  const r=await pg.evaluate(async(st)=>{
   const sp=SPIELE.find(x=>x.id==='geister');
   const platz=document.createElement('div');platz.className='spielplatz';
   document.body.appendChild(platz);
   let fertig=null;
   const F=sp.bau(platz,{stufe:st,fertig:(ok,n)=>{fertig={ok,n};}});
   let fuerstNach=null,t=0;
   while(!fertig&&t<90000){
    await new Promise(r=>requestAnimationFrame(r));t+=16;
    const z=F.zustand();
    if(z.boss&&fuerstNach===null)fuerstNach=Math.round(t/1000);
    const ziel=z.boss?z.fuerst:(z.geister.length?z.geister.reduce((a,g)=>(a&&a.y>g.y)?a:g,null):null);
    if(ziel)F.zug(ziel.x,ziel.y);
   }
   F.ende&&F.ende();platz.remove();
   return {fertig,fuerstNach};
  },st);
  pruef('Stufe '+st+': der Fürst erscheint',r.fuerstNach!==null,
    r.fuerstNach===null?'nie':('nach '+r.fuerstNach+' s'));
  pruef('Stufe '+st+': ein ruhiger Durchgang gewinnt',!!(r.fertig&&r.fertig.ok),
    JSON.stringify(r.fertig));
 }
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
