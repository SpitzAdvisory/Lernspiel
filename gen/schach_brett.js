/* ============================================================
   SPITZ Lernen — Schach: Brett, Ansichten, Uhr
   ============================================================
   Drei Ansichten auf dasselbe Brett.

   Die Draufsicht ist die Arbeitsansicht. Jedes Lehrbuch, jedes
   Diagramm und die Notation selbst sehen so aus, und ein Kind, das
   Schach lernt, muss diese Ansicht lesen koennen. Belege, dass eine
   raeumliche Ansicht das Lernen foerdert, habe ich keine gefunden -
   und keine, dass sie schadet. Sie ist darum zuschaltbar und nicht
   Vorgabe. Das ist eine Schlussfolgerung und keine Messung.

   Die Spieleransicht kippt dasselbe Brett nach hinten, als saesse man
   davor. Die Gegneransicht dreht es zusaetzlich um 180 Grad: das Kind
   sieht die Stellung so, wie der Gegner sie sieht. Fuer die Frage
   «was will mein Gegner» ist das die nuetzlichste der drei. */

const SCH_ANSICHT=[
 {id:'oben',  kipp:0, de:'Draufsicht',en:'Top view',fr:'Vue de dessus'},
 {id:'spieler',kipp:52,de:'Spieleransicht',en:'Player’s view',fr:'Vue du joueur'},
 {id:'gegner', kipp:52,dreh:true,de:'Gegneransicht',en:'Opponent’s view',fr:'Vue de l’adversaire'}];

/* Die Figuren als Umrisse. Gezeichnet wird mit Pfaden statt mit
   Schriftzeichen, weil die Schachzeichen eines Zeichensatzes auf den
   Geraeten der Kinder verschieden aussehen und auf manchen fehlen. */
const SCH_FIGUR={
 1:'M22 9c-2 0-3.6 1.6-3.6 3.6 0 .9.3 1.6.8 2.2-1.6.9-2.7 2.6-2.7 4.6 0 2.2 1.2 4 3 4.9-2.7 1-5.8 3.3-5.8 8.7h16.6c0-5.4-3.1-7.7-5.8-8.7 1.8-.9 3-2.7 3-4.9 0-2-1.1-3.7-2.7-4.6.5-.6.8-1.3.8-2.2C25.6 10.6 24 9 22 9z',
 2:'M15 33c0-4 2-7 5-9 0 0-2.5-1-4-3-1-1.4-1-3 .5-5.5C18 13 20 11 23 10.5c1.5-.3 2.5.5 2.5 1.5 0 .6-.3 1-.5 1.5 2 .5 4 2 5 4.5 1.2 3 1 7 1 15H15z M19.5 18.5c.5 0 1 .4 1 1s-.5 1-1 1-1-.4-1-1 .5-1 1-1z',
 3:'M22 10c1.2 0 2.2 1 2.2 2.2 0 .7-.3 1.3-.8 1.7 2.8 1.4 5.1 4.3 5.1 7.8 0 2.4-1.1 4.3-2.6 5.6 1.4.6 2.6 1.4 3.4 2.2H16.7c.8-.8 2-1.6 3.4-2.2-1.5-1.3-2.6-3.2-2.6-5.6 0-3.5 2.3-6.4 5.1-7.8-.5-.4-.8-1-.8-1.7 0-1.2 1-2.2 2.2-2.2z M15 32h14v2H15z',
 4:'M13 33h18v-3H13v3z M15 30V15h-2v-5h4v3h3v-3h4v3h3v-3h4v5h-2v15H15z',
 5:'M11 33h22l-1-4H12l-1 4z M12 28l-2-15 5 4 3-7 4 7 4-7 3 7 5-4-2 15H12z M22 6.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
 6:'M22 7v4 M19.5 9.5h5 M22 11c0 0-5 2-5 7 0 4 5 7 5 7s5-3 5-7c0-5-5-7-5-7z M12 33h20v-3c0-6-4-8-10-8s-10 2-10 8v3z'};
const SCH_FARBE={hell:'#f6efe2',dunkel:'#b9a27c',rand:'#2b3b4e',
 weiss:'#fffdf7',schwarz:'#2b3240',letzt:'#f2d06b',zug:'#6fae7b',
 fehler:'#d0674f',hinweis:'#4f86c6'};

/* Eine Brettansicht. `o` kennt: ansicht, seite (von welcher Seite man
   schaut), zugErlaubt, beiZug. */
function schBrett(S,o){
 o=o||{};
 const el=document.createElement('div');
 el.className='schbrett';
 const buehne=document.createElement('div');
 buehne.className='schbuehne';
 el.append(buehne);
 const svgNS='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(svgNS,'svg');
 svg.setAttribute('viewBox','0 0 360 360');
 svg.setAttribute('class','schsvg');
 buehne.append(svg);
 const gFeld=document.createElementNS(svgNS,'g');
 const gMarke=document.createElementNS(svgNS,'g');
 const gFigur=document.createElementNS(svgNS,'g');
 const gPfeil=document.createElementNS(svgNS,'g');
 svg.append(gFeld,gMarke,gFigur,gPfeil);
 const B={el,svg,stellung:S,ansicht:o.ansicht||'oben',seite:o.seite||1,
  gewaehlt:-1,letzt:null,marken:[],pfeile:[],gesperrt:!o.zugErlaubt};

 /* Bildschirmkoordinate eines Feldes, immer aus Sicht von B.seite. */
 const px=f=>{
  const x=f&7, y=f>>4;
  return B.seite>0?{x:x*45,y:(7-y)*45}:{x:(7-x)*45,y:y*45};};
 const feldAus=(mx,my)=>{
  const sx=Math.floor(mx/45), sy=Math.floor(my/45);
  if(sx<0||sx>7||sy<0||sy>7)return -1;
  return B.seite>0?schFeld(sx,7-sy):schFeld(7-sx,sy);};

 function zeichneFelder(){
  gFeld.replaceChildren();
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){
   const f=B.seite>0?schFeld(x,7-y):schFeld(7-x,y);
   const r=document.createElementNS(svgNS,'rect');
   r.setAttribute('x',x*45);r.setAttribute('y',y*45);
   r.setAttribute('width',45);r.setAttribute('height',45);
   r.setAttribute('fill',((f&7)+(f>>4))%2?SCH_FARBE.hell:SCH_FARBE.dunkel);
   gFeld.append(r);}
  /* Die Koordinaten gehoeren ans Brett: das Kind soll die Felder
     benennen lernen, nicht raten. */
  for(let i=0;i<8;i++){
   const l=document.createElementNS(svgNS,'text');
   l.setAttribute('x',i*45+3);l.setAttribute('y',357);
   l.setAttribute('class','schkoord');
   l.textContent='abcdefgh'[B.seite>0?i:7-i];
   const z=document.createElementNS(svgNS,'text');
   z.setAttribute('x',2);z.setAttribute('y',i*45+13);
   z.setAttribute('class','schkoord');
   z.textContent=B.seite>0?(8-i):(i+1);
   gFeld.append(l,z);}}

 function zeichneFiguren(){
  gFigur.replaceChildren();
  for(let f=0;f<128;f++){
   if(f&0x88){f+=7;continue;}
   const p=B.stellung.brett[f];
   if(!p)continue;
   const {x,y}=px(f);
   const g=document.createElementNS(svgNS,'g');
   g.setAttribute('transform','translate('+x+','+y+') scale(1.0227)');
   const pf=document.createElementNS(svgNS,'path');
   pf.setAttribute('d',SCH_FIGUR[Math.abs(p)]);
   pf.setAttribute('fill',p>0?SCH_FARBE.weiss:SCH_FARBE.schwarz);
   pf.setAttribute('stroke',p>0?SCH_FARBE.rand:'#11161f');
   pf.setAttribute('stroke-width','1.4');
   pf.setAttribute('stroke-linejoin','round');
   g.append(pf);
   g.dataset.feld=f;
   gFigur.append(g);}}

 function zeichneMarken(){
  gMarke.replaceChildren();
  const marke=(f,farbe,punkt)=>{
   const {x,y}=px(f);
   if(punkt){
    const c=document.createElementNS(svgNS,'circle');
    c.setAttribute('cx',x+22.5);c.setAttribute('cy',y+22.5);
    c.setAttribute('r',B.stellung.brett[f]?19:7);
    c.setAttribute('fill',B.stellung.brett[f]?'none':farbe);
    c.setAttribute('stroke',B.stellung.brett[f]?farbe:'none');
    c.setAttribute('stroke-width','4');
    c.setAttribute('opacity','.65');
    gMarke.append(c);return;}
   const r=document.createElementNS(svgNS,'rect');
   r.setAttribute('x',x);r.setAttribute('y',y);
   r.setAttribute('width',45);r.setAttribute('height',45);
   r.setAttribute('fill',farbe);r.setAttribute('opacity','.5');
   gMarke.append(r);};
  if(B.letzt){marke(B.letzt.von,SCH_FARBE.letzt);marke(B.letzt.nach,SCH_FARBE.letzt);}
  for(const m of B.marken)marke(m.feld,m.farbe||SCH_FARBE.hinweis);
  if(B.gewaehlt>=0){
   marke(B.gewaehlt,SCH_FARBE.zug);
   if(o.zeigeZuege!==false)
    for(const z of schZuege(B.stellung,B.gewaehlt))marke(z.nach,SCH_FARBE.zug,true);}}

 function zeichnePfeile(){
  gPfeil.replaceChildren();
  if(!B.pfeile.length)return;
  const def=document.createElementNS(svgNS,'defs');
  def.innerHTML='<marker id="schspitze" markerWidth="4" markerHeight="4" refX="2.2" refY="2" orient="auto">'+
   '<path d="M0,0 L4,2 L0,4 z" fill="'+SCH_FARBE.hinweis+'"/></marker>';
  gPfeil.append(def);
  for(const p of B.pfeile){
   const a=px(p.von), b=px(p.nach);
   const l=document.createElementNS(svgNS,'line');
   l.setAttribute('x1',a.x+22.5);l.setAttribute('y1',a.y+22.5);
   l.setAttribute('x2',b.x+22.5);l.setAttribute('y2',b.y+22.5);
   l.setAttribute('stroke',p.farbe||SCH_FARBE.hinweis);
   l.setAttribute('stroke-width','6');l.setAttribute('opacity','.75');
   l.setAttribute('marker-end','url(#schspitze)');
   gPfeil.append(l);}}

 function ansichtSetzen(){
  const a=SCH_ANSICHT.find(x=>x.id===B.ansicht)||SCH_ANSICHT[0];
  /* Die raeumlichen Ansichten kippen das ganze Brett. Die Figuren
     bleiben flach auf dem Brett liegen, weil aufgerichtete Figuren
     sich gegenseitig verdecken - genau das Problem, das jedes
     Diagramm vermeidet. */
  buehne.style.transform=a.kipp?('perspective(900px) rotateX('+a.kipp+'deg)'):'none';
  B.seite=a.dreh?-(o.seite||1):(o.seite||1);
  zeichneFelder();zeichneFiguren();zeichneMarken();zeichnePfeile();}

 B.neu=()=>{zeichneFiguren();zeichneMarken();zeichnePfeile();};
 B.ansichtWechseln=id=>{B.ansicht=id;ansichtSetzen();};
 B.drehen=()=>{o.seite=-(o.seite||1);ansichtSetzen();};
 B.setzen=S2=>{B.stellung=S2;B.gewaehlt=-1;B.neu();};
 B.markieren=(liste)=>{B.marken=liste||[];zeichneMarken();};
 B.pfeilen=(liste)=>{B.pfeile=liste||[];zeichnePfeile();};
 B.letztSetzen=z=>{B.letzt=z?{von:z.von,nach:z.nach}:null;zeichneMarken();};
 B.sperren=w=>{B.gesperrt=w;};

 /* Zughandhabung: antippen, Figur waehlen, Ziel antippen. Ziehen mit
    dem Finger kommt dazu, weil Kinder das erwarten. */
 const tippen=ev=>{
  if(B.gesperrt)return;
  const r=svg.getBoundingClientRect();
  const p=ev.changedTouches?ev.changedTouches[0]:ev;
  const mx=(p.clientX-r.left)/r.width*360, my=(p.clientY-r.top)/r.height*360;
  const f=feldAus(mx,my);
  if(f<0)return;
  if(B.gewaehlt>=0){
   const moeglich=schZuege(B.stellung,B.gewaehlt).filter(z=>z.nach===f);
   if(moeglich.length){
    const z=moeglich.length>1?null:moeglich[0];
    if(z)o.beiZug&&o.beiZug(z);
    else o.beiUmwandlung&&o.beiUmwandlung(moeglich);
    B.gewaehlt=-1;zeichneMarken();return;}}
  const fig=B.stellung.brett[f];
  B.gewaehlt=(fig&&Math.sign(fig)===B.stellung.amZug)?f:-1;
  zeichneMarken();};
 svg.addEventListener('click',tippen);
 svg.addEventListener('touchend',e=>{e.preventDefault();tippen(e);},{passive:false});

 ansichtSetzen();
 return B;}

/* ---- Die Uhr ----
   Fischer-Inkrement: nach jedem Zug kommt eine feste Zeit dazu. Die
   Bronstein-Verzoegerung gibt nur die gebrauchte Zeit zurueck, hoechstens
   die Verzoegerung; angespart wird dabei nichts. */
function schUhr(grundMin,inkrSek,o){
 o=o||{};
 const U={zeit:{1:grundMin*60000,'-1':grundMin*60000},inkr:(inkrSek||0)*1000,
  laeuft:0,seit:0,art:o.art||'fischer',verzoegert:0,abgelaufen:0};
 let takt=null;
 U.start=seite=>{
  U.stop();
  if(!grundMin)return;
  U.laeuft=seite;U.seit=Date.now();U.verzoegert=0;
  takt=setInterval(()=>{
   const w=U.rest(U.laeuft);
   if(w<=0){U.stop();U.abgelaufen=U.laeuft;o.beiAblauf&&o.beiAblauf(U.laeuft);}
   else o.beiTakt&&o.beiTakt(U);},200);};
 U.rest=seite=>{
  let t=U.zeit[seite];
  if(U.laeuft===seite){
   let gelaufen=Date.now()-U.seit;
   if(U.art==='bronstein')gelaufen=Math.max(0,gelaufen-U.inkr);
   t-=gelaufen;}
  return Math.max(0,t);};
 U.gezogen=seite=>{
  if(!grundMin)return;
  let gelaufen=Date.now()-U.seit;
  if(U.art==='bronstein')gelaufen=Math.max(0,gelaufen-Math.min(U.inkr,gelaufen));
  U.zeit[seite]=Math.max(0,U.zeit[seite]-gelaufen);
  if(U.art==='fischer')U.zeit[seite]+=U.inkr;
  U.start(-seite);};
 U.stop=()=>{if(takt){clearInterval(takt);takt=null;}U.laeuft=0;};
 U.text=seite=>{
  const t=U.rest(seite), s=Math.ceil(t/1000);
  const m=Math.floor(s/60);
  /* Unter zehn Sekunden zaehlt die Uhr Zehntel, so wie am Turnier. */
  if(t<10000)return (t/1000).toFixed(1);
  return m+':'+String(s%60).padStart(2,'0');};
 return U;}
