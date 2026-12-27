/* ============================================================
   SPITZ Lernen — Schach: die Regeln
   ============================================================
   Eine eigene Regel-Engine, kein fremdes Paket. Sie muss stimmen,
   darum wird sie gegen die veroeffentlichten Perft-Zahlen geprueft
   (die Anzahl Stellungen nach n Halbzuegen aus bekannten
   Teststellungen). Massgebend sind die FIDE-Regeln vom 1.1.2023.

   Darstellung: 0x88. Ein Brett von 128 Feldern, davon 64 gueltig;
   ein Feld liegt genau dann auf dem Brett, wenn (feld & 0x88) == 0.
   Das macht die Randpruefung zu einer einzigen Rechnung.

   Figuren als Zahlen: 1 Bauer, 2 Springer, 3 Laeufer, 4 Turm,
   5 Dame, 6 Koenig; Weiss positiv, Schwarz negativ. */

const SCH_LEER=0, SCH_B=1, SCH_S=2, SCH_L=3, SCH_T=4, SCH_D=5, SCH_K=6;
/* Die Buchstaben in den drei Sprachen. Deutsch und Franzoesisch
   schreiben dieselbe Dame mit D, aber Laeufer und Springer anders. */
const SCH_BUCH={
 de:{1:'',2:'S',3:'L',4:'T',5:'D',6:'K'},
 en:{1:'',2:'N',3:'B',4:'R',5:'Q',6:'K'},
 fr:{1:'',2:'C',3:'F',4:'T',5:'D',6:'R'}};
const SCH_NAME={
 de:{1:'Bauer',2:'Springer',3:'Läufer',4:'Turm',5:'Dame',6:'König'},
 en:{1:'pawn',2:'knight',3:'bishop',4:'rook',5:'queen',6:'king'},
 fr:{1:'pion',2:'cavalier',3:'fou',4:'tour',5:'dame',6:'roi'}};

/* Zuggeneratoren je Figur, als Feldversatz im 0x88-Brett. */
const SCH_SPRUNG={2:[-33,-31,-18,-14,14,18,31,33],6:[-17,-16,-15,-1,1,15,16,17]};
const SCH_STRAHL={3:[-17,-15,15,17],4:[-16,-1,1,16],5:[-17,-16,-15,-1,1,15,16,17]};

function schFeld(x,y){return y*16+x;}              /* x 0..7 von a, y 0..7 von Reihe 1 */
function schAufBrett(f){return (f&0x88)===0;}
function schName(f){return 'abcdefgh'[f&7]+(1+(f>>4));}
function schAusName(s){
 if(typeof s!=='string'||s.length<2)return -1;
 const x='abcdefgh'.indexOf(s[0].toLowerCase()), y=parseInt(s[1],10)-1;
 if(x<0||!(y>=0&&y<=7))return -1;
 return schFeld(x,y);}

/* Eine Stellung. brett[0..127], amZug 1 oder -1, rochade als Zeichenkette,
   ep als Feld oder -1, halb = Halbzuege seit Bauernzug oder Schlagen,
   zug = Zugnummer. */
function schStellung(fen){
 const S={brett:new Int8Array(128),amZug:1,roch:'KQkq',ep:-1,halb:0,zug:1,
  koenig:{1:-1,'-1':-1},verlauf:[],schluessel:[]};
 schFenLesen(S,fen||'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
 return S;}

function schFenLesen(S,fen){
 const t=String(fen).trim().split(/\s+/);
 S.brett.fill(0);
 let x=0,y=7;
 const karte={p:-SCH_B,n:-SCH_S,b:-SCH_L,r:-SCH_T,q:-SCH_D,k:-SCH_K,
  P:SCH_B,N:SCH_S,B:SCH_L,R:SCH_T,Q:SCH_D,K:SCH_K};
 for(const c of t[0]){
  if(c==='/'){y--;x=0;continue;}
  if(c>='1'&&c<='8'){x+=+c;continue;}
  const p=karte[c];
  if(p===undefined)throw new Error('FEN: unbekanntes Zeichen '+c);
  S.brett[schFeld(x,y)]=p;x++;}
 S.amZug=(t[1]==='b')?-1:1;
 S.roch=(t[2]&&t[2]!=='-')?t[2]:'';
 S.ep=(t[3]&&t[3]!=='-')?schAusName(t[3]):-1;
 S.halb=t[4]?parseInt(t[4],10)||0:0;
 S.zug=t[5]?parseInt(t[5],10)||1:1;
 schKoenigeSuchen(S);
 S.verlauf=[];S.schluessel=[schSchluessel(S)];
 return S;}

function schKoenigeSuchen(S){
 S.koenig={1:-1,'-1':-1};
 for(let f=0;f<128;f++){
  if(!schAufBrett(f))continue;
  const p=S.brett[f];
  if(p===SCH_K)S.koenig[1]=f;
  else if(p===-SCH_K)S.koenig[-1]=f;}}

function schFen(S){
 let aus='';
 for(let y=7;y>=0;y--){
  let leer=0;
  for(let x=0;x<8;x++){
   const p=S.brett[schFeld(x,y)];
   if(!p){leer++;continue;}
   if(leer){aus+=leer;leer=0;}
   const z='.pnbrqk'[Math.abs(p)];
   aus+=p>0?z.toUpperCase():z;}
  if(leer)aus+=leer;
  if(y)aus+='/';}
 return aus+' '+(S.amZug>0?'w':'b')+' '+(S.roch||'-')+' '+
  (S.ep>=0?schName(S.ep):'-')+' '+S.halb+' '+S.zug;}

/* Der Schluessel fuer die Stellungswiederholung: Stellung, Zugrecht,
   Rochaderechte und en-passant-Recht. Artikel 9.2.2 der FIDE-Regeln
   verlangt genau diese vier. */
function schSchluessel(S){
 const f=schFen(S).split(' ');
 return f[0]+' '+f[1]+' '+f[2]+' '+f[3];}

/* Greift die Seite `seite` das Feld `ziel` an? */
function schAngegriffen(S,ziel,seite){
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  const p=S.brett[f];
  if(!p||Math.sign(p)!==seite)continue;
  const a=Math.abs(p);
  if(a===SCH_B){
   const r=seite>0?16:-16;
   if(f+r-1===ziel||f+r+1===ziel){
    /* Der Bauer schlaegt schraeg; die Randpruefung verhindert den
       Sprung ueber die a- und h-Linie hinaus. */
    if(schAufBrett(f+r-1)&&f+r-1===ziel)return true;
    if(schAufBrett(f+r+1)&&f+r+1===ziel)return true;}
   continue;}
  if(a===SCH_S||a===SCH_K){
   for(const d of SCH_SPRUNG[a])if(f+d===ziel&&schAufBrett(f+d))return true;
   continue;}
  for(const d of SCH_STRAHL[a]||[]){
   let z=f+d;
   while(schAufBrett(z)){
    if(z===ziel)return true;
    if(S.brett[z])break;
    z+=d;}}}
 return false;}

function schImSchach(S,seite){
 const k=S.koenig[seite];
 return k>=0&&schAngegriffen(S,k,-seite);}

/* Alle Zuege, die der Reihe nach geprueft werden. Ein Zug ist
   {von,nach,figur,schlag,um,art}; art: '' | 'ep' | 'kurz' | 'lang'. */
function schZuege(S,nurVon){
 const aus=[],seite=S.amZug;
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  const p=S.brett[f];
  if(!p||Math.sign(p)!==seite)continue;
  if(nurVon!==undefined&&f!==nurVon)continue;
  const a=Math.abs(p);
  if(a===SCH_B){
   const r=seite>0?16:-16, start=seite>0?1:6, letzte=seite>0?7:0;
   const eins=f+r;
   if(schAufBrett(eins)&&!S.brett[eins]){
    if((eins>>4)===letzte)for(const u of [SCH_D,SCH_T,SCH_L,SCH_S])
      aus.push({von:f,nach:eins,figur:p,schlag:0,um:u,art:''});
    else{
     aus.push({von:f,nach:eins,figur:p,schlag:0,um:0,art:''});
     const zwei=f+2*r;
     if((f>>4)===start&&!S.brett[zwei])
      aus.push({von:f,nach:zwei,figur:p,schlag:0,um:0,art:'doppel'});}}
   for(const d of [r-1,r+1]){
    const z=f+d;
    if(!schAufBrett(z))continue;
    const ziel=S.brett[z];
    if(ziel&&Math.sign(ziel)!==seite){
     if((z>>4)===letzte)for(const u of [SCH_D,SCH_T,SCH_L,SCH_S])
       aus.push({von:f,nach:z,figur:p,schlag:ziel,um:u,art:''});
     else aus.push({von:f,nach:z,figur:p,schlag:ziel,um:0,art:''});}
    else if(z===S.ep&&!ziel)
     aus.push({von:f,nach:z,figur:p,schlag:-seite*SCH_B,um:0,art:'ep'});}
   continue;}
  if(a===SCH_S||a===SCH_K){
   for(const d of SCH_SPRUNG[a]){
    const z=f+d;
    if(!schAufBrett(z))continue;
    const ziel=S.brett[z];
    if(ziel&&Math.sign(ziel)===seite)continue;
    aus.push({von:f,nach:z,figur:p,schlag:ziel,um:0,art:''});}
   continue;}
  for(const d of SCH_STRAHL[a]){
   let z=f+d;
   while(schAufBrett(z)){
    const ziel=S.brett[z];
    if(ziel&&Math.sign(ziel)===seite)break;
    aus.push({von:f,nach:z,figur:p,schlag:ziel,um:0,art:''});
    if(ziel)break;
    z+=d;}}}
 /* Rochade. Nicht aus dem Schach, nicht durch ein angegriffenes Feld,
    nicht ins Schach; Koenig und Turm duerfen nicht gezogen haben. */
 if(nurVon===undefined||nurVon===S.koenig[seite]){
  const k=S.koenig[seite], reihe=seite>0?0:7;
  if(k===schFeld(4,reihe)&&!schImSchach(S,seite)){
   const kurz=seite>0?'K':'k', lang=seite>0?'Q':'q';
   if(S.roch.indexOf(kurz)>=0&&S.brett[schFeld(7,reihe)]===seite*SCH_T&&
      !S.brett[schFeld(5,reihe)]&&!S.brett[schFeld(6,reihe)]&&
      !schAngegriffen(S,schFeld(5,reihe),-seite)&&!schAngegriffen(S,schFeld(6,reihe),-seite))
    aus.push({von:k,nach:schFeld(6,reihe),figur:seite*SCH_K,schlag:0,um:0,art:'kurz'});
   if(S.roch.indexOf(lang)>=0&&S.brett[schFeld(0,reihe)]===seite*SCH_T&&
      !S.brett[schFeld(1,reihe)]&&!S.brett[schFeld(2,reihe)]&&!S.brett[schFeld(3,reihe)]&&
      !schAngegriffen(S,schFeld(3,reihe),-seite)&&!schAngegriffen(S,schFeld(2,reihe),-seite))
    aus.push({von:k,nach:schFeld(2,reihe),figur:seite*SCH_K,schlag:0,um:0,art:'lang'});}}
 /* Erst jetzt die Legalitaet: ein Zug, der den eigenen Koenig im
    Schach laesst, faellt weg. Die Probezuege fuehren keine
    Buchhaltung: sie werden sofort wieder zurueckgenommen, und der
    Schluessel fuer die Wiederholung kostet je Zug eine ganze FEN. */
 const legal=[], vorher=S.schnell;
 S.schnell=true;
 for(const z of aus){
  schZiehen(S,z);
  if(!schImSchach(S,seite))legal.push(z);
  schZurueck(S);}
 S.schnell=vorher;
 return legal;}

function schZiehen(S,z){
 const seite=Math.sign(z.figur);
 S.verlauf.push({z,roch:S.roch,ep:S.ep,halb:S.halb,zug:S.zug,
  koenig:S.koenig[seite],geschlagenAuf:-1});
 const h=S.verlauf[S.verlauf.length-1];
 S.brett[z.von]=0;
 if(z.art==='ep'){
  const weg=z.nach-(seite>0?16:-16);
  h.geschlagenAuf=weg;
  S.brett[weg]=0;}
 S.brett[z.nach]=z.um?seite*z.um:z.figur;
 if(Math.abs(z.figur)===SCH_K){
  S.koenig[seite]=z.nach;
  if(z.art==='kurz'){const r=seite>0?0:7;S.brett[schFeld(5,r)]=S.brett[schFeld(7,r)];S.brett[schFeld(7,r)]=0;}
  if(z.art==='lang'){const r=seite>0?0:7;S.brett[schFeld(3,r)]=S.brett[schFeld(0,r)];S.brett[schFeld(0,r)]=0;}}
 /* Rochaderechte erloeschen, sobald Koenig oder Turm bewegt oder der
    Turm geschlagen wird. */
 let roch=S.roch;
 if(Math.abs(z.figur)===SCH_K)roch=roch.replace(seite>0?/[KQ]/g:/[kq]/g,'');
 const ecken={[schFeld(0,0)]:'Q',[schFeld(7,0)]:'K',[schFeld(0,7)]:'q',[schFeld(7,7)]:'k'};
 if(ecken[z.von])roch=roch.replace(ecken[z.von],'');
 if(ecken[z.nach])roch=roch.replace(ecken[z.nach],'');
 S.roch=roch;
 S.ep=(z.art==='doppel')?(z.von+(seite>0?16:-16)):-1;
 S.halb=(Math.abs(z.figur)===SCH_B||z.schlag)?0:S.halb+1;
 if(seite<0)S.zug++;
 S.amZug=-seite;
 /* Der Schluessel kostet eine FEN je Zug. Waehrend der Suche wird er
    nicht gebraucht und darum uebersprungen; die Wiederholung zaehlt
    nur die wirklich gespielte Partie. */
 if(!S.schnell)S.schluessel.push(schSchluessel(S));
 return S;}

function schZurueck(S){
 const h=S.verlauf.pop();
 if(!h)return S;
 const z=h.z, seite=Math.sign(z.figur);
 S.brett[z.von]=z.figur;
 S.brett[z.nach]=0;
 if(z.art==='ep'){S.brett[h.geschlagenAuf]=z.schlag;}
 else if(z.schlag)S.brett[z.nach]=z.schlag;
 if(Math.abs(z.figur)===SCH_K){
  S.koenig[seite]=h.koenig;
  if(z.art==='kurz'){const r=seite>0?0:7;S.brett[schFeld(7,r)]=S.brett[schFeld(5,r)];S.brett[schFeld(5,r)]=0;}
  if(z.art==='lang'){const r=seite>0?0:7;S.brett[schFeld(0,r)]=S.brett[schFeld(3,r)];S.brett[schFeld(3,r)]=0;}}
 S.roch=h.roch;S.ep=h.ep;S.halb=h.halb;S.zug=h.zug;S.amZug=seite;
 if(!S.schnell)S.schluessel.pop();
 return S;}

/* Der Stand der Partie nach den FIDE-Regeln. */
function schStand(S){
 const zuege=schZuege(S);
 if(!zuege.length)
  return schImSchach(S,S.amZug)?{ende:'matt',sieger:-S.amZug}:{ende:'patt',sieger:0};
 if(S.halb>=150)return {ende:'75zuege',sieger:0};
 let n=0;
 if(!S.schnell&&S.schluessel.length){
  const letzt=S.schluessel[S.schluessel.length-1];
  for(const k of S.schluessel)if(k===letzt)n++;
  if(n>=5)return {ende:'fuenffach',sieger:0};}
 if(schTot(S))return {ende:'tot',sieger:0};
 return {ende:'',sieger:0,
  /* Anspruch, nicht Automatik: Artikel 9.2 und 9.3 verlangen die
     Reklamation durch den Spieler. */
  anspruch:(n>=3?'dreifach':(S.halb>=100?'50zuege':''))};}

/* Tote Stellung nach Artikel 5.2.2: kein Matt mehr moeglich. Geprueft
   werden die anerkannten Faelle K-K, K+L-K, K+S-K und K+L-K+L mit
   gleichfarbigen Laeufern. */
function schTot(S){
 const fig=[];
 for(let f=0;f<128;f++){
  if(f&0x88){f+=7;continue;}
  const p=S.brett[f];
  if(p&&Math.abs(p)!==SCH_K)fig.push({p,f});}
 if(!fig.length)return true;
 if(fig.length===1)return Math.abs(fig[0].p)===SCH_L||Math.abs(fig[0].p)===SCH_S;
 if(fig.length===2&&fig.every(x=>Math.abs(x.p)===SCH_L)&&Math.sign(fig[0].p)!==Math.sign(fig[1].p)){
  const farbe=f=>((f&7)+(f>>4))&1;
  return farbe(fig[0].f)===farbe(fig[1].f);}
 return false;}

/* ---- Notation ---- */
/* SAN in der gewaehlten Sprache. Die Buchstaben unterscheiden sich,
   die Felder nicht. */
function schSan(S,z,spr){
 const B=SCH_BUCH[spr||'de']||SCH_BUCH.de;
 if(z.art==='kurz')return schAnhang(S,z,'O-O');
 if(z.art==='lang')return schAnhang(S,z,'O-O-O');
 const a=Math.abs(z.figur);
 let s='';
 if(a===SCH_B){
  if(z.schlag)s='abcdefgh'[z.von&7]+'x';
  s+=schName(z.nach);
  if(z.um)s+='='+B[z.um];}
 else{
  s=B[a];
  /* Eindeutigkeit: nur so viel Herkunft, wie noetig ist. */
  const gleich=schZuege(S).filter(y=>y!==z&&Math.abs(y.figur)===a&&y.nach===z.nach&&y.von!==z.von);
  if(gleich.length){
   const linie=gleich.filter(y=>(y.von&7)===(z.von&7)).length;
   const reihe=gleich.filter(y=>(y.von>>4)===(z.von>>4)).length;
   if(!linie)s+='abcdefgh'[z.von&7];
   else if(!reihe)s+=String(1+(z.von>>4));
   else s+=schName(z.von);}
  if(z.schlag)s+='x';
  s+=schName(z.nach);}
 return schAnhang(S,z,s);}
function schAnhang(S,z,s){
 schZiehen(S,z);
 const st=schStand(S);
 const nach=st.ende==='matt'?'#':(schImSchach(S,S.amZug)?'+':'');
 schZurueck(S);
 return s+nach;}

/* UCI: e2e4, e7e8q. */
function schUci(z){
 return schName(z.von)+schName(z.nach)+(z.um?'.pnbrqk'[z.um]:'');}
function schAusUci(S,u){
 if(typeof u!=='string'||u.length<4)return null;
 const von=schAusName(u.slice(0,2)), nach=schAusName(u.slice(2,4));
 const um=u.length>4?'.pnbrqk'.indexOf(u[4].toLowerCase()):0;
 return schZuege(S).find(z=>z.von===von&&z.nach===nach&&(!um||z.um===um))||null;}
/* SAN lesen, in allen drei Sprachen, mit und ohne Zeichen. */
function schAusSan(S,s,spr){
 if(typeof s!=='string')return null;
 const t=s.replace(/[+#!?]/g,'').replace(/[−–—]/g,'-').trim();
 const zuege=schZuege(S);
 const spr3=spr?[spr]:['de','en','fr'];
 if(/^(0-0-0|O-O-O)$/i.test(t))return zuege.find(z=>z.art==='lang')||null;
 if(/^(0-0|O-O)$/i.test(t))return zuege.find(z=>z.art==='kurz')||null;
 for(const sp of spr3)for(const z of zuege)
  if(schSan(S,z,sp).replace(/[+#]/g,'')===t)return z;
 /* Ohne Figurenbuchstabe: reines Feld, etwa «e4». */
 if(/^[a-h][1-8]$/.test(t)){
  const tr=zuege.filter(z=>schName(z.nach)===t);
  if(tr.length===1)return tr[0];}
 return null;}

/* ---- Perft: die Zahl der Stellungen nach n Halbzuegen ----
   Dient allein der Pruefung der Regeln. */
function schPerft(S,tiefe){
 if(tiefe===0)return 1;
 const zuege=schZuege(S);
 if(tiefe===1)return zuege.length;
 let n=0;
 for(const z of zuege){schZiehen(S,z);n+=schPerft(S,tiefe-1);schZurueck(S);}
 return n;}
