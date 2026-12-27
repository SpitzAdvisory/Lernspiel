/* ============================================================
   SPITZ Lernen — Schach: die Gegner
   ============================================================
   Zwei Quellen fuer Zuege.

   Stockfish 19 (einfaedig, Lite-Fassung) laeuft in einem eigenen
   Worker und liefert die genaue Bewertung fuer die Zugkritik und die
   starken Gegner. Die Datei liegt unveraendert daneben; sie steht
   unter GPL-3.0, darum Lizenz und Quelle im Impressum. Mehrfaedig
   ginge nur mit den Kopfzeilen Cross-Origin-Opener-Policy und
   Cross-Origin-Embedder-Policy, die GitHub Pages nicht setzt.

   Die eigene Engine traegt die unteren Stufen. Die Forschung sagt,
   dass menschenaehnliche schwache Gegner noetig sind: Maia deckt erst
   ab etwa 1100 ab, und ein kuenstlich verdummtes Stockfish spielt
   «unmenschlich», also makellos mit eingestreuten Zufallsfehlern.
   Felix ist sieben. Fuer ihn baut die eigene Engine den Fehler so,
   wie ein Mensch ihn macht: sie uebersieht etwas, statt zu wuerfeln. */

/* ---- Bewertung ----
   Figurenwerte in Hundertstel-Bauern und Felder-Tafeln aus der
   klassischen «simplified evaluation function» (Tomasz Michniewski),
   weil sie einfach, nachvollziehbar und fuer Unterrichtszwecke
   ausreichend ist. Sie erzeugt genau die Zuege, die ein Lehrer
   begruendet: Figuren entwickeln, Zentrum besetzen, Koenig in
   Sicherheit. */
const SCH_WERT={1:100,2:320,3:330,4:500,5:900,6:20000};
const SCH_TAFEL={
 1:[0,0,0,0,0,0,0,0, 5,10,10,-20,-20,10,10,5, 5,-5,-10,0,0,-10,-5,5,
    0,0,0,20,20,0,0,0, 5,5,10,25,25,10,5,5, 10,10,20,30,30,20,10,10,
    50,50,50,50,50,50,50,50, 0,0,0,0,0,0,0,0],
 2:[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,5,5,0,-20,-40,
    -30,5,10,15,15,10,5,-30, -30,0,15,20,20,15,0,-30,
    -30,5,15,20,20,15,5,-30, -30,0,10,15,15,10,0,-30,
    -40,-20,0,0,0,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
 3:[-20,-10,-10,-10,-10,-10,-10,-20, -10,5,0,0,0,0,5,-10,
    -10,10,10,10,10,10,10,-10, -10,0,10,10,10,10,0,-10,
    -10,5,5,10,10,5,5,-10, -10,0,5,10,10,5,0,-10,
    -10,0,0,0,0,0,0,-10, -20,-10,-10,-10,-10,-10,-10,-20],
 4:[0,0,0,5,5,0,0,0, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
    -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
    5,10,10,10,10,10,10,5, 0,0,0,0,0,0,0,0],
 5:[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,5,0,0,0,0,-10,
    -10,5,5,5,5,5,0,-10, 0,0,5,5,5,5,0,-5, -5,0,5,5,5,5,0,-5,
    -10,0,5,5,5,5,0,-10, -10,0,0,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
 6:[20,30,10,0,0,10,30,20, 20,20,0,0,0,0,20,20, -10,-20,-20,-20,-20,-20,-20,-10,
    -20,-30,-30,-40,-40,-30,-30,-20, -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30],
 /* Der Koenig im Endspiel gehoert in die Mitte, nicht in die Ecke. */
 66:[-50,-30,-30,-30,-30,-30,-30,-50, -30,-30,0,0,0,0,-30,-30,
    -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
    -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30,
    -30,-20,-10,0,0,-10,-20,-30, -50,-40,-30,-20,-20,-30,-40,-50]};

function schIndex(f,seite){
 const x=f&7, y=f>>4;
 return seite>0?(y*8+x):((7-y)*8+x);}

/* Endspiel, sobald beide Seiten ohne Dame sind oder wenig Material
   bleibt. Die Grenze entscheidet nur, welche Koenigstafel gilt. */
function schEndspiel(S){
 let schwer=0;
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  const a=Math.abs(S.brett[f]);
  if(a===SCH_D)schwer+=4;
  else if(a===SCH_T)schwer+=2;
  else if(a===SCH_L||a===SCH_S)schwer+=1;}
 return schwer<=6;}

function schBewerten(S){
 let w=0;
 const end=schEndspiel(S);
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  const p=S.brett[f];
  if(!p)continue;
  const a=Math.abs(p), seite=Math.sign(p);
  const tafel=SCH_TAFEL[(a===SCH_K&&end)?66:a];
  w+=seite*(SCH_WERT[a]+tafel[schIndex(f,seite)]);}
 /* Das Laeuferpaar ist in offenen Stellungen etwas wert und ist ein
    Begriff, den der Unterricht ohnehin einfuehrt. */
 let lw=0,ls=0;
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  if(S.brett[f]===SCH_L)lw++;
  else if(S.brett[f]===-SCH_L)ls++;}
 if(lw>=2)w+=30;
 if(ls>=2)w-=30;
 return w;}

const SCH_MATT=100000;

/* Alpha-Beta mit Ruhesuche. Die Ruhesuche verhindert den
   Horizonteffekt: ohne sie haelt die Engine eine Stellung fuer gut,
   in der im naechsten Zug die Dame faellt. */
function schSuche(S,tiefe,alpha,beta,zaehler){
 zaehler.n++;
 if(!S.schnell)S.schnell=true;
 const stand=schStand(S);
 if(stand.ende==='matt')return -SCH_MATT+ (20-tiefe);
 if(stand.ende==='patt'||stand.ende==='tot'||stand.ende==='fuenffach'||stand.ende==='75zuege')return 0;
 if(tiefe<=0)return schRuhe(S,alpha,beta,zaehler,4);
 let beste=-Infinity;
 for(const z of schSortiert(S)){
  schZiehen(S,z);
  const w=-schSuche(S,tiefe-1,-beta,-alpha,zaehler);
  schZurueck(S);
  if(w>beste)beste=w;
  if(w>alpha)alpha=w;
  if(alpha>=beta)break;}
 return beste;}

function schRuhe(S,alpha,beta,zaehler,rest){
 zaehler.n++;
 const steht=S.amZug*schBewerten(S);
 if(rest<=0)return steht;
 if(steht>=beta)return beta;
 if(steht>alpha)alpha=steht;
 for(const z of schZuege(S)){
  if(!z.schlag&&!z.um)continue;
  schZiehen(S,z);
  const w=-schRuhe(S,-beta,-alpha,zaehler,rest-1);
  schZurueck(S);
  if(w>=beta)return beta;
  if(w>alpha)alpha=w;}
 return alpha;}

/* Zugsortierung: Schlagzuege zuerst, wertvolles Opfer zuletzt. Das
   macht die Suche um ein Vielfaches schneller. */
function schSortiert(S){
 const zuege=schZuege(S);
 for(const z of zuege){
  z._w=0;
  if(z.schlag)z._w=10*SCH_WERT[Math.abs(z.schlag)]-SCH_WERT[Math.abs(z.figur)];
  if(z.um)z._w+=SCH_WERT[z.um];}
 return zuege.sort((a,b)=>b._w-a._w);}

/* Alle Zuege mit ihrer Bewertung, aus Sicht der Seite am Zug. */
function schZugListe(S,tiefe){
 const zaehler={n:0}, aus=[];
 const vorher=S.schnell; S.schnell=true;
 for(const z of schSortiert(S)){
  schZiehen(S,z);
  const w=-schSuche(S,tiefe-1,-Infinity,Infinity,zaehler);
  schZurueck(S);
  aus.push({zug:z,wert:w});}
 S.schnell=vorher;
 aus.sort((a,b)=>b.wert-a.wert);
 return aus;}

/* ---- Die Gegner ----
   Jede Stufe hat eine Suchtiefe und ein Mass dafuer, wie oft sie
   etwas uebersieht. «Versehen» heisst: die Engine rechnet die Stellung
   mit einer um eins kleineren Tiefe und nimmt den zweit- oder
   drittbesten Zug, nicht einen zufaelligen. So entsteht der Fehler,
   den ein Mensch macht, und nicht der eines kaputten Rechners.

   Die genannten Zahlen sind Schaetzungen fuer die eigene Engine, in
   der App als «etwa» ausgewiesen und ueber die Spielergebnisse der
   Kinder nachkalibriert. Sie sind keine gemessenen Elo-Zahlen. */
const SCH_STUFEN=[
 {id:1,etwa:250, tiefe:1,versehen:0.75,haengen:0.9,
  n:{de:'Anfänger',en:'Beginner',fr:'Débutant'}},
 {id:2,etwa:450, tiefe:1,versehen:0.55,haengen:0.6,
  n:{de:'Lehrling',en:'Apprentice',fr:'Apprenti'}},
 {id:3,etwa:650, tiefe:2,versehen:0.45,haengen:0.35,
  n:{de:'Schüler',en:'Pupil',fr:'Élève'}},
 {id:4,etwa:850, tiefe:2,versehen:0.3,haengen:0.15,
  n:{de:'Fortgeschritten',en:'Improver',fr:'Confirmé'}},
 {id:5,etwa:1050,tiefe:3,versehen:0.2,haengen:0.05,
  n:{de:'Klubspieler',en:'Club player',fr:'Joueur de club'}},
 {id:6,etwa:1300,tiefe:3,versehen:0.12,haengen:0,
  n:{de:'Starker Klubspieler',en:'Strong club player',fr:'Fort joueur de club'}},
 {id:7,etwa:1600,tiefe:4,versehen:0.06,haengen:0,
  n:{de:'Turnierspieler',en:'Tournament player',fr:'Joueur de tournoi'}},
 {id:8,etwa:1900,tiefe:4,versehen:0,haengen:0,sf:1400,
  n:{de:'Experte',en:'Expert',fr:'Expert'}},
 {id:9,etwa:2200,tiefe:5,versehen:0,haengen:0,sf:1800,
  n:{de:'Meister',en:'Master',fr:'Maître'}},
 {id:10,etwa:2600,tiefe:6,versehen:0,haengen:0,sf:2400,
  n:{de:'Grossmeister',en:'Grandmaster',fr:'Grand maître'}}];

/* Haengt nach diesem Zug eine eigene Figur ungedeckt? Die unteren
   Stufen duerfen das mit einer gewissen Haeufigkeit zulassen - genau
   das tut ein Kind, und genau daran lernt der Gegner das Schlagen. */
function schHaengt(S,z){
 schZiehen(S,z);
 const seite=-S.amZug;
 let verlust=0;
 for(const g of schZuege(S)){
  if(!g.schlag)continue;
  const gewinn=SCH_WERT[Math.abs(g.schlag)];
  schZiehen(S,g);
  let zurueck=0;
  for(const r of schZuege(S))if(r.nach===g.nach&&r.schlag)
   zurueck=Math.max(zurueck,SCH_WERT[Math.abs(r.schlag)]);
  schZurueck(S);
  verlust=Math.max(verlust,gewinn-zurueck);}
 schZurueck(S);
 return verlust;}

function schBotZug(S,stufe,zufall){
 const st=SCH_STUFEN.find(x=>x.id===stufe)||SCH_STUFEN[2];
 const R=zufall||Math.random;
 /* Ohne Stockfish rechnet die eigene Engine; tiefer als vier geht sie
    nicht in vertretbarer Zeit (Tiefe 4 braucht hier rund 2.6 Sekunden). */
 const liste=schZugListe(S,Math.min(4,st.tiefe));
 if(!liste.length)return null;
 /* Ein Matt in einem Zug nimmt auch die unterste Stufe. Ein Gegner,
    der ein Matt stehen laesst, verwirrt das Kind mehr, als er ihm
    hilft. */
 if(liste[0].wert>=SCH_MATT-30)return liste[0].zug;
 /* Freies Material nimmt jede Stufe ab 2 mit; Stufe 1 uebersieht es
    manchmal, weil das Schlagen erst gelernt werden muss. */
 if(st.id>=2){
  const frei=liste.find(x=>x.zug.schlag&&schHaengt(S,x.zug)<=0&&
   SCH_WERT[Math.abs(x.zug.schlag)]>=300);
  if(frei&&R()>0.15)return frei.zug;}
 let wahl=liste[0];
 if(R()<st.versehen&&liste.length>1){
  /* Das Versehen: einer der naechstbesten Zuege statt des besten.
     Die Auswahl bleibt auf das obere Drittel beschraenkt, damit kein
     sinnloser Zug entsteht. */
  const obergrenze=Math.max(2,Math.ceil(liste.length/3));
  wahl=liste[1+Math.floor(R()*(Math.min(obergrenze,liste.length)-1))];}
 if(st.haengen>0&&R()<st.haengen){
  /* Absichtlich etwas stehen lassen, damit das Kind das Schlagen
     ueben kann. Nie die Dame und nie ins Matt. */
  const opfer=liste.filter(x=>{
   const v=schHaengt(S,x.zug);
   return v>=100&&v<=500&&x.wert>-SCH_MATT+50;});
  if(opfer.length)wahl=opfer[Math.floor(R()*opfer.length)];}
 return wahl.zug;}

/* ---- Stockfish, wenn verfuegbar ----
   Der Worker wird erst geladen, wenn er gebraucht wird: 1.85 MB
   wollen nicht beim Start der App ueber die Leitung. */
const SCH_SF={worker:null,bereit:false,warteschlange:[],laedt:false,fehler:''};
function schSfLaden(){
 return new Promise(fertig=>{
  if(SCH_SF.bereit)return fertig(true);
  if(SCH_SF.fehler)return fertig(false);
  if(SCH_SF.laedt){const t=setInterval(()=>{
   if(SCH_SF.bereit||SCH_SF.fehler){clearInterval(t);fertig(SCH_SF.bereit);}},100);return;}
  SCH_SF.laedt=true;
  let w;
  try{w=new Worker('schach/stockfish-19-lite-single.js');}
  catch(e){SCH_SF.fehler=String(e);SCH_SF.laedt=false;return fertig(false);}
  const aufgeben=setTimeout(()=>{
   if(!SCH_SF.bereit){SCH_SF.fehler='Zeit abgelaufen';SCH_SF.laedt=false;
    try{w.terminate();}catch(_){}
    fertig(false);}},20000);
  w.onerror=()=>{clearTimeout(aufgeben);SCH_SF.fehler='Worker';SCH_SF.laedt=false;fertig(false);};
  w.onmessage=e=>{
   const z=typeof e.data==='string'?e.data:(e.data&&e.data.data)||'';
   if(/uciok/.test(z)){w.postMessage('isready');return;}
   if(/readyok/.test(z)&&!SCH_SF.bereit){
    clearTimeout(aufgeben);SCH_SF.bereit=true;SCH_SF.laedt=false;SCH_SF.worker=w;
    fertig(true);return;}
   for(const h of SCH_SF.warteschlange)h(z);};
  w.postMessage('uci');});}

/* Eine Analyse: Bewertung in Hundertsteln aus Sicht von Weiss und der
   beste Zug. mehrere>1 liefert die besten n Zuege (MultiPV), was fuer
   die abgestuften Hinweise gebraucht wird. */
function schSfAnalyse(fen,tiefe,mehrere){
 return new Promise(async fertig=>{
  if(!await schSfLaden())return fertig(null);
  const w=SCH_SF.worker, pv=Math.max(1,mehrere||1);
  const linien={};
  let letzteTiefe=0;
  const hoeren=z=>{
   let m=z.match(/^info .*?depth (\d+).*?multipv (\d+).*?score (cp|mate) (-?\d+).*?\bpv\b (.+)$/);
   if(m){
    letzteTiefe=+m[1];
    linien[+m[2]]={tiefe:+m[1],art:m[3],wert:+m[4],pv:m[5].trim().split(/\s+/)};
    return;}
   m=z.match(/^bestmove (\S+)/);
   if(m){
    SCH_SF.warteschlange=SCH_SF.warteschlange.filter(h=>h!==hoeren);
    const seite=/ b /.test(fen)?-1:1;
    const liste=Object.keys(linien).sort((a,b)=>a-b).map(k=>{
     const L=linien[k];
     /* Stockfish rechnet aus Sicht der Seite am Zug; die App rechnet
        durchgehend aus Sicht von Weiss. */
     return {zug:L.pv[0],pv:L.pv,tiefe:L.tiefe,
      cp:L.art==='cp'?seite*L.wert:null,
      matt:L.art==='mate'?seite*L.wert:null};});
    fertig({bester:m[1]==='(none)'?null:m[1],tiefe:letzteTiefe,linien:liste});}};
  SCH_SF.warteschlange.push(hoeren);
  w.postMessage('setoption name MultiPV value '+pv);
  w.postMessage('position fen '+fen);
  w.postMessage('go depth '+(tiefe||12));});}

/* Der Zug eines starken Gegners. Stockfish begrenzt seine Staerke
   ueber UCI_Elo; die Skala ist gegen andere Programme geeicht, nicht
   gegen Menschen (Stockfish-Dokumentation: «anchored to CCRL 40/4»).
   Die App nennt sie darum als Naeherung. */
async function schSfZug(fen,elo,bewegung){
 if(!await schSfLaden())return null;
 const w=SCH_SF.worker;
 return new Promise(fertig=>{
  const hoeren=z=>{
   const m=z.match(/^bestmove (\S+)/);
   if(m){SCH_SF.warteschlange=SCH_SF.warteschlange.filter(h=>h!==hoeren);
    fertig(m[1]==='(none)'?null:m[1]);}};
  SCH_SF.warteschlange.push(hoeren);
  w.postMessage('setoption name MultiPV value 1');
  if(elo){
   w.postMessage('setoption name UCI_LimitStrength value true');
   w.postMessage('setoption name UCI_Elo value '+Math.max(1320,Math.min(3190,elo)));}
  else w.postMessage('setoption name UCI_LimitStrength value false');
  w.postMessage('position fen '+fen);
  w.postMessage('go movetime '+(bewegung||600));});}

/* Der Zug des Gegners, gleich welcher Herkunft. */
async function schGegnerZug(S,stufe){
 const st=SCH_STUFEN.find(x=>x.id===stufe)||SCH_STUFEN[2];
 if(st.sf){
  const u=await schSfZug(schFen(S),st.sf,500);
  if(u){const z=schAusUci(S,u);if(z)return z;}}
 return schBotZug(S,st.id);}
