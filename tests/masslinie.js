/* Masse in Figuren.

   Felix bekam am 12.12.2026 eine zusammengesetzte Fläche, deren «4 cm»
   auf halber Höhe der linken Seite stand - genau auf der Höhe der
   inneren Ecke und im zwei Zentimeter breiten linken Streifen. Gemeint
   war die ganze linke Seite, gelesen wurde das obere Stück.

   Geprüft wird darum nicht, ob eine Zahl dasteht, sondern ob sie an
   einer Masslinie steht, die genau die Strecke überspannt, die sie
   nennt: Anfang und Ende der Linie müssen auf den Ecken der Figur
   liegen. Dazu die Rechnung selbst, damit die Zahlen zur Fläche passen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/masstest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof mtopic==='function'&&typeof massWaag==='function');

 /* ---------- 1 Die Masslinie selbst ---------- */
 const linie=await pg.evaluate(()=>{
  const s=svgBox(300,200);
  massWaag(s,40,160,120,'5 cm',100);
  massSenk(s,20,140,60,'4 cm',80);
  const l=[...s.querySelectorAll('line')].map(e=>['x1','y1','x2','y2']
   .map(a=>+e.getAttribute(a)).concat([e.getAttribute('stroke-dasharray')||'']));
  return {texte:[...s.querySelectorAll('text')].map(e=>e.textContent),
   kaesten:s.querySelectorAll('rect').length,
   waagHaupt:l.some(x=>x[1]===120&&x[3]===120&&Math.min(x[0],x[2])===40&&Math.max(x[0],x[2])===160),
   waagEnden:[40,160].every(x=>l.some(y=>y[0]===x&&y[2]===x&&y[1]===115&&y[3]===125)),
   senkHaupt:l.some(x=>x[0]===60&&x[2]===60&&Math.min(x[1],x[3])===20&&Math.max(x[1],x[3])===140),
   senkEnden:[20,140].every(y=>l.some(x=>x[1]===y&&x[3]===y&&x[0]===55&&x[2]===65)),
   hilf:l.filter(x=>x[4]).length};});
 pruef('die waagrechte Masslinie überspannt die Strecke',linie.waagHaupt);
 pruef('sie trägt an beiden Enden einen Strich',linie.waagEnden);
 pruef('die senkrechte Masslinie überspannt die Strecke',linie.senkHaupt);
 pruef('auch sie trägt an beiden Enden einen Strich',linie.senkEnden);
 pruef('je zwei Hilfslinien führen zur Kante',linie.hilf===4,linie.hilf);
 pruef('die Zahl steht an der Linie',linie.texte.join(',')==='5 cm,4 cm',linie.texte.join(','));
 pruef('ein weisser Kasten hält die Zahl frei',linie.kaesten===2,linie.kaesten);

 /* ---------- 2 Zusammengesetzte Flächen ---------- */
 const r=await pg.evaluate(()=>{
  const tp=mtopic('m5-composite');
  const schlecht=[];let geprueft=0;
  for(let i=0;i<120;i++){
   const it=tp.g(2);const s=it.fig();
   const pfad=s.querySelector('path').getAttribute('d');
   /* M ml mt h a v b h c v d h -e z */
   const z=pfad.match(/-?\d+(?:\.\d+)?/g).map(Number);
   const [ml,mt,a,b,c,d,e]=z;
   const W=Math.abs(e)/30,H=(b+d)/30,w=c/30,h2=b/30;
   geprueft++;
   const texte=[...s.querySelectorAll('text')].map(t=>t.textContent).sort();
   const soll=[W+' cm',H+' cm',w+' cm',h2+' cm'].sort();
   if(texte.join('|')!==soll.join('|'))schlecht.push('Beschriftung '+texte.join(',')+' statt '+soll.join(','));
   if(String(it.answer)!==String(W*H-w*h2))schlecht.push('Antwort '+it.answer+' statt '+(W*H-w*h2));
   const lin=[...s.querySelectorAll('line')].map(x=>['x1','y1','x2','y2']
    .map(k=>+x.getAttribute(k)).concat([x.getAttribute('stroke')||'']));
   const rot=lin.filter(x=>x[4]!=='#DDE5EE');
   /* Die Höhe: eine senkrechte rote Linie von der oberen bis zur
      unteren Kante der Figur, nicht nur bis zur inneren Ecke. */
   const hoehe=rot.some(x=>x[0]===x[2]&&Math.min(x[1],x[3])===mt&&Math.max(x[1],x[3])===mt+H*30);
   if(!hoehe)schlecht.push('die Höhe '+H+' hat keine Masslinie über die ganze Seite');
   const laenge=rot.some(x=>x[1]===x[3]&&Math.min(x[0],x[2])===ml&&Math.max(x[0],x[2])===ml+W*30);
   if(!laenge)schlecht.push('die Länge '+W+' hat keine Masslinie über die ganze Seite');
   /* Keine Zahl darf auf der Fläche der Figur liegen: dort liest sie
      sich als Mass der nächstbesten Kante. */
   for(const t of s.querySelectorAll('text')){
    const x=+t.getAttribute('x'),y=+t.getAttribute('y')-5;
    const drin=x>ml+4&&x<ml+W*30-4&&y>mt+4&&y<mt+H*30-4
     &&!(x>ml+(W-w)*30&&y<mt+h2*30);
    if(drin)schlecht.push('«'+t.textContent+'» steht auf der Figur');}
   if(schlecht.length>6)break;}
  return {geprueft,schlecht};});
 pruef('120 Figuren gezeichnet',r.geprueft>=60,r.geprueft);
 pruef('jede Figur trägt genau ihre vier Masse und die richtige Fläche',
  !r.schlecht.length,r.schlecht.slice(0,4).join(' | '));

 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
