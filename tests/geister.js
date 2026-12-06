/* Sichtbarkeit der Geister, gemessen statt geschaetzt.
   Urs meldete am 12.11.2026 zum dritten Mal, die Geister seien zu
   schwer zu erkennen. Zweimal war die Deckkraft erhoeht worden, zweimal
   blieb die Klage. Seither traegt jeder Geist einen Schein, und dieser
   Test misst nach: der hellste Punkt der Gestalt gegen einen Fleck
   Hintergrund, der von jedem Geist weit genug weg liegt.

   Am 17.11.2026 fiel der Test auf dem Bauserver aus, lokal nicht: ein
   Geist mass dort 2.3 statt 3. Die Geister stehen zufaellig und
   bewegen sich; kreuzen sich zwei, hellt der Schein des einen den
   Grund des anderen auf, und das Verhaeltnis sackt fuer einen Moment.
   Gemessen wird darum ueber mehrere Zeitpunkte und je Geist der
   Mittelwert der Lage: ein vorbeiziehender Nachbar darf den Test nicht
   kippen, eine dauerhaft blasse Gestalt schon. Ein zweiter, tieferer
   Ein Riegel auf den Einzelwert waere falsch: ein einzelner Augenblick
   liefert auch 0.7, wenn die Gestalt gerade hinter einer anderen liegt.
   Das misst die Lage der Geister zueinander, nicht ihre Sichtbarkeit.
   Massgeblich ist der Mittelwert ueber die Zeit. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest,
   und wer dort waehrend des Laufs hineinschreibt, kann einer anderen
   Pruefdatei eine halb geschriebene Seite unterschieben. */
const D='/tmp/claude-0/geistertest';
/* Diese Datei bediente bisher nur, was in D schon lag. Allein gestartet
   prueft sie dann eine alte Fassung: am 2.12.2026 mass sie darum jede
   Stufe mit genau einem Geist, weil die Nummern der Geister in der
   alten app.html fehlten. Die Datei wird jetzt selbst hingelegt. */
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
const MINDEST=3.0;   /* uebliche Untergrenze fuer ein grafisches Objekt */
const PROBEN=7;      /* so viele Zeitpunkte je Stufe */
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:900,height:900}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof SPIELE!=='undefined'&&SPIELE.some(s=>s.id==='geister'));

 /* PROBEN muss in die Seite hinein; eine Node-Konstante ist dort nicht
    sichtbar, und die Schleife liefe dann gar nicht. */
 const r=await pg.evaluate(async([MIND,PROBEN])=>{
  const sp=SPIELE.find(s=>s.id==='geister');
  const lum=(d,i)=>0.2126*d[i]/255+0.7152*d[i+1]/255+0.0722*d[i+2]/255;
  const out=[];
  for(let st=1;st<=5;st++){
   const platz=document.createElement('div');
   platz.style.cssText='width:420px';document.body.appendChild(platz);
   const F=sp.bau(platz,{stufe:st,fertig:()=>{}});
   /* Die Laterne steht ohne Beruehrung auf (0|0), also in der Ecke des
      Feldes, und leuchtet auf Stufe 1 mit Radius 150 hinein. Ein Geist
      in dieser Ecke misst dann gegen einen aufgehellten Ring statt
      gegen den Dunkelgrund: am 2.12.2026 ergab das auf Stufe 1 einmal
      2.5, waehrend die drei anderen Geister 6.17 bis 7.97 zeigten.
      Gemessen werden soll die Sichtbarkeit im Dunkeln, darum wird die
      Laterne vor der Messung aus dem Feld geschoben. */
   F.zug(-9999,-9999);
   const cv=platz.querySelector('canvas');
   await new Promise(r=>setTimeout(r,1500));
   /* Gemessen wird auf einem Abzug, nicht auf der laufenden Flaeche.
      Ein Durchgang liest rund hundert Bildstellen aus; auf dem
      Bauserver dauert das lange genug, dass die Geister dabei
      weiterziehen. Der Ring um eine Gestalt lag dann auf derselben
      Gestalt an ihrem neuen Ort, und der Grund war so hell wie sie
      selbst: am 6.12.2026 ergab das 1.21 neben 6.1, 12.38 und 12.41,
      waehrend derselbe Stand lokal dreimal durchlief. Der Abzug wird
      im selben Arbeitsschritt wie der Stand genommen, also ohne
      Zwischenbild, und Lage und Bildpunkte gehoeren damit zusammen. */
   const abzug=document.createElement('canvas');
   abzug.width=cv.width;abzug.height=cv.height;
   const c=abzug.getContext('2d',{willReadFrequently:true});
   /* Der Schein misst 32, die Gestalt rund 22: 40 deckt beide. Hoeher
      angesetzt bleiben zu wenige freie Ringpunkte uebrig, und die Probe
      faellt aus. Der Lichtkreis bleibt ebenfalls draussen. */
   const imLicht=(z,x,y)=>z.licht&&Math.hypot(z.licht.x-x,z.licht.y-y)<=(z.sicht||0)+10;
   const reihen=[];
   for(let durchgang=0;durchgang<PROBEN;durchgang++){
   if(durchgang)await new Promise(r=>setTimeout(r,260));
   const dpr=cv.width/cv.getBoundingClientRect().width;
   /* Ein Punkt gilt als Hintergrund, wenn kein Geist naeher als 40 liegt. */
   const proben=[];
   /* Stand und Abzug gehoeren zusammen und werden darum ohne Pause
      hintereinander genommen. Verglichen wird ueber die bestaendige
      Nummer des Geistes; der Platz im Feld verschiebt sich, sobald ein
      Geist geht. */
   const z=F.zustand();
   c.clearRect(0,0,abzug.width,abzug.height);
   c.drawImage(cv,0,0);
   /* Mond, Fledermaeuse und Kuerbisschein leuchten ebenfalls. Am
      4.12.2026 fiel die Pruefung auf dem Bauserver mit 2.07 aus und
      lokal in zwei von 26 Laeufen mit 1.92: der Ring um eine Gestalt
      lag auf einer dieser Stellen, und der Grund war hell. Das Spiel
      meldet sie jetzt in deko. */
   const imDeko=(z2,x,y)=>(z2.deko||[]).some(d=>Math.hypot(d.x-x,d.y-y)<=d.r+10);
   const weg=(x,y)=>z.geister.every(q=>Math.hypot((q.zx==null?q.x:q.zx)-x,q.y-y)>40)
    &&!imLicht(z,x,y)&&!imDeko(z,x,y);
   for(const g of z.geister){
    const nr=g.nr;
    /* Gemessen wird an der gezeichneten Lage. Die Gestalt schwankt um
       bis zu 5 Pixel um g.x; das Pruefkaestchen misst 30 Bildpunkte,
       also 15 Pixel, und verfehlte die helle Mitte. Am 2.12.2026 ergab
       das 1.41 neben 4.84 bis 12.76. */
    const zx=(g.zx==null?g.x:g.zx);
    const px=Math.round(zx*dpr), py=Math.round(g.y*dpr);
    if(px<20||py<20||px>cv.width-20||py>cv.height-20)continue;
    /* Hellster Punkt der Gestalt */
    const gd=c.getImageData(px-15,py-15,30,30).data;
    let hell=0;for(let i=0;i<gd.length;i+=4)hell=Math.max(hell,lum(gd,i));
    /* Hintergrund: der Ring direkt um die Gestalt, ausserhalb ihres
       Scheins. Das ist der Vergleich, den das Auge zieht - ein Fleck
       am anderen Bildrand sagt nichts darueber, ob die Gestalt
       auffaellt. Punkte, die zu einem anderen Geist gehoeren, bleiben
       draussen. */
    const ring=[];
    for(let a=0;a<360;a+=15){
     const rad=a*Math.PI/180;
     const bx=zx+Math.cos(rad)*48, by=g.y+Math.sin(rad)*48;
     if(bx<6||by<6||bx>cv.width/dpr-6||by>cv.height/dpr-6)continue;
     if(!weg(bx,by))continue;
     const bd=c.getImageData(Math.round(bx*dpr),Math.round(by*dpr),2,2).data;
     let sum=0,n=0;for(let i=0;i<bd.length;i+=4){sum+=lum(bd,i);n++;}
     ring.push(sum/(n||1));}
    if(ring.length<6)continue;
    /* Die Gegenprobe auf den spaeteren Stand entfaellt: auf dem Abzug
       steht der Geist, wo ihn der Stand nennt, und ein Geist, der
       inzwischen gegangen ist, aendert am gemessenen Bild nichts. */
    ring.sort((x,y)=>x-y);
    const hg=ring[Math.floor(ring.length/2)];   /* Median, gegen Ausreisser */
    /* Beim naechsten Ausfall soll ablesbar sein, woran es lag: wo die
       Gestalt stand, wie hell sie und ihr Grund waren, und was an
       Licht in der Naehe lag. Ein Geist, der eine ganze Messreihe
       lang neben einer hellen Stelle steht, sieht sonst aus wie eine
       blasse Gestalt. */
    const nah=(liste,fx,fy)=>{let d=null;for(const q of liste||[]){
      const e=Math.hypot(fx(q)-zx,fy(q)-g.y);if(d===null||e<d)d=e;}
     return d===null?null:Math.round(d);};
    proben.push({gi:nr,hell:+hell.toFixed(3),grund:+hg.toFixed(3),
     v:+((hell+0.05)/(hg+0.05)).toFixed(2),
     x:Math.round(zx),y:Math.round(g.y),ringpunkte:ring.length,
     zumGeist:nah(z.geister.filter(q=>q.nr!==nr),q=>(q.zx==null?q.x:q.zx),q=>q.y),
     zumDeko:nah(z.deko,q=>q.x,q=>q.y)});}
   reihen.push(proben);
   }
   F.ende&&F.ende();platz.remove();
   /* Je Geist der Mittelwert der Lage ueber die Zeitpunkte.
      Ein Geist am Bildrand oder mit zu wenig freiem Ring faellt aus der
      Probe. Wird nach der Reihenfolge im Feld zusammengefasst, rutschen
      danach alle weiteren Geister um einen Platz, und der Mittelwert
      vermischt zwei Gestalten - das ergab am 1.12.2026 einmalig 1.21,
      waehrend derselbe Lauf allein 4 bis 6 zeigte. Zusammengefasst wird
      darum nach der Nummer des Geistes, nicht nach der Reihenfolge. */
   const median=a=>{const b2=a.slice().sort((u,v)=>u-v);
    return b2.length?b2[Math.floor(b2.length/2)]:null;};
   const nummern=[...new Set([].concat.apply([],reihen).map(p=>p.gi))].sort((a,b)=>a-b);
   const jeGeist=[];
   for(const gi of nummern){
    const w=reihen.map(x=>{const p=x.find(y=>y.gi===gi);return p&&p.v;})
     .filter(v=>typeof v==='number');
    if(w.length)jeGeist.push({gi,lage:median(w),tiefst:Math.min.apply(null,w),n:w.length});}
   /* Der schlechteste Geist mit seinen Einzelwerten, fuer den Fall,
      dass die Stufe durchfaellt. */
   let schwach=null;
   if(jeGeist.length){
    const g0=jeGeist.reduce((a,b)=>a.lage<=b.lage?a:b);
    schwach={nr:g0.gi,lage:g0.lage,
     einzeln:reihen.map(x=>{const p=x.find(y=>y.gi===g0.gi);
      return p?{v:p.v,hell:p.hell,grund:p.grund,x:p.x,y:p.y,
       ring:p.ringpunkte,zumGeist:p.zumGeist,zumDeko:p.zumDeko}:null;}).filter(Boolean)};}
   out.push({stufe:st,gemessen:jeGeist.length,
    schlechtestes:jeGeist.length?Math.min.apply(null,jeGeist.map(g=>g.lage)):null,
    tiefstes:jeGeist.length?Math.min.apply(null,jeGeist.map(g=>g.tiefst)):null,
    schwach,
    proben:jeGeist.map(g=>({v:g.lage,tief:g.tiefst}))});}
  return out;},[MINDEST,PROBEN]);

 for(const x of r){
  pruef('Stufe '+x.stufe+': mindestens ein Geist gemessen',x.gemessen>0,x.gemessen);
  if(!x.gemessen)continue;
  if(x.schlechtestes<MINDEST&&x.schwach)
   console.log('   Stufe '+x.stufe+', Geist '+x.schwach.nr+': '+
    JSON.stringify(x.schwach.einzeln));
  pruef('Stufe '+x.stufe+': jeder Geist hebt sich mit '+MINDEST+':1 ab',
   x.schlechtestes>=MINDEST,
   'schlechtestes '+x.schlechtestes+' | '+x.proben.map(p=>p.v).join(', '));
}
 /* Die Helligkeit darf mit der Stufe sinken, aber nicht unter die Schwelle. */
 const alle=r.filter(x=>x.gemessen).map(x=>x.schlechtestes);
 pruef('Auch die hoechste Stufe bleibt ueber der Schwelle',
  alle.length===5&&Math.min.apply(null,alle)>=MINDEST,JSON.stringify(alle));
 pruef('Keine Seitenfehler',perr.length===0,perr.slice(0,2).join(' | '));
 for(const [s,n,x] of aus)console.log(s,n,x);
 const fehler=aus.filter(x=>x[0]==='FAIL').length;
 console.log(fehler?('FEHLER: '+fehler):('Alles gut: '+aus.length+' Pruefungen'));
 await b.close();srv.close();process.exit(fehler?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
