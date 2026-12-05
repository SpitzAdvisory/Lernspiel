/* Wackelturm: der Endstand muss auf dem Schirm stehen.

   Der Ausgang faellt in der Tipp-Funktion, das Bild entsteht im Takt.
   Ohne einen letzten Strich vor dem Abbruch zeigt die Leinwand den
   Stand von vor dem letzten Tipp: drei Fehler sind gezaehlt, zu sehen
   sind zwei. Gemessen wird hier, was wirklich gemalt wurde, indem
   fillText mitgeschrieben wird. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/turmtest';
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

 const vorbereiten=()=>pg.evaluate(()=>{
  window.__gemalt=[];
  if(!window.__alt){window.__alt=CanvasRenderingContext2D.prototype.fillText;
   CanvasRenderingContext2D.prototype.fillText=function(txt,...r){
    if(/\d+\s*\/\s*\d+/.test(String(txt)))window.__gemalt.push(String(txt));
    return window.__alt.call(this,txt,...r);};}
  document.querySelectorAll('.spielplatz').forEach(e=>e.remove());
  const sp=SPIELE.find(x=>x.id==='turm');
  const platz=document.createElement('div');platz.className='spielplatz';
  document.body.appendChild(platz);
  window.__fertig=null;
  window.__F=sp.bau(platz,{stufe:5,fertig:(ok,n)=>{window.__fertig={ok,n};}});
 });

 /* 1 Niederlage: drei Fehlschlaege kurz nach dem Erscheinen des Klotzes,
    solange er am Rand steht und den Turm nicht trifft. */
 await vorbereiten();
 for(let k=0;k<3;k++){
  await pg.waitForTimeout(340);
  await pg.evaluate(()=>{__gemalt.length=0;__F.tipp(0,0);});
 }
 const n=await pg.evaluate(()=>({fertig:__fertig,zustand:__F.zustand(),gemalt:__gemalt.slice(-1)[0]||''}));
 pruef('Die Niederlage wird gemeldet',n.fertig&&n.fertig.ok===false,JSON.stringify(n.fertig));
 pruef('Innen stehen drei Fehler',n.zustand.fehler===3,n.zustand.fehler);
 pruef('Gemalt wird der Endstand, nicht der vorletzte',/3\s*\/\s*3/.test(n.gemalt),n.gemalt);

 /* 2 Sieg: der letzte Klotz muss noch erscheinen. Gesetzt wird er von
    Hand, indem der Tipp genau dann faellt, wenn der Klotz deckt. */
 await vorbereiten();
 const s=await pg.evaluate(async()=>{
  const F=__F;let schutz=0;
  while(!__fertig&&schutz++<4000){
   await new Promise(r=>requestAnimationFrame(r));
   const z=F.zustand();
   if(z.akt&&z.unten){
    const l=Math.max(z.akt.x,z.unten.x), r2=Math.min(z.akt.x+z.akt.b,z.unten.x+z.unten.b);
    if(r2-l>z.unten.b-2){__gemalt.length=0;F.tipp(0,0);}
   }
  }
  return {fertig:__fertig,zustand:F.zustand(),gemalt:__gemalt.slice(-1)[0]||''};
 });
 pruef('Der Sieg wird gemeldet',s.fertig&&s.fertig.ok===true,JSON.stringify(s.fertig));
 pruef('Gemalt wird der volle Turm',/12\s*\/\s*12/.test(s.gemalt),s.gemalt);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [st,nm,x] of aus){if(st==='FAIL')schlecht++;console.log(st+' '+nm+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
