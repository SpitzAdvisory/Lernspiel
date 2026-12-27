/* ============================================================
   SPITZ Lernen — Schach: Zugkritik und Einstufung
   ============================================================ */

/* ---- Die Bewertung in Gewinnchancen ----
   Lichess rechnet offen und dokumentiert die Formel auf
   lichess.org/page/accuracy. Hundertstel-Bauern sind als Mass
   untauglich, weil ein Verlust von 200 Hundertsteln bei Gleichstand
   die Partie entscheidet und bei einer Dame mehr nichts bedeutet.

   Gewinnchance in Prozent = 50 + 50 * (2/(1+e^(-0.00368208*cp)) - 1)

   Der Faktor stammt aus einer Ausgleichung ueber Lichess-Partien
   (lila PR 11148), nicht aus Stockfishs eigenem Modell. */
const SCH_LICHESS_K=0.00368208;
function schGewinnChance(cp){
 /* Ergebnis in [-1, 1] aus Sicht von Weiss. */
 return 2/(1+Math.exp(-SCH_LICHESS_K*Math.max(-1000,Math.min(1000,cp))))-1;}
function schGewinnProzent(cp){return 50+50*schGewinnChance(cp);}

/* Die Schwellen stehen in Advice.scala im Quelltext von lila:
   0.3 grober Fehler, 0.2 Fehler, 0.1 Ungenauigkeit, angewandt auf den
   Verlust an Gewinnchance in der Skala [-1, 1]. Weil Prozent = 50 +
   50*Chance ist, sind das 15, 10 und 5 Prozentpunkte. Die im Netz
   verbreiteten 10/20/30 Prozent sind falsch. */
const SCH_SCHWELLE={grob:0.3,fehler:0.2,ungenau:0.1};

/* Die Genauigkeit eines Zuges, ebenfalls nach Lichess:
   103.1668 * e^(-0.04354 * Verlust in Prozentpunkten) - 3.1669. */
function schZugGenauigkeit(vorher,nachher){
 const d=Math.max(0,vorher-nachher);
 return Math.max(0,Math.min(100,103.1668*Math.exp(-0.04354*d)-3.1669+1));}

/* Das Urteil ueber einen Zug. `vor` und `nach` sind Bewertungen aus
   Sicht von Weiss, entweder {cp} oder {matt}. `seite` ist die Seite,
   die gezogen hat. */
function schUrteil(vor,nach,seite){
 /* Matt hat eigene Regeln, weil Hundertstel dort nichts aussagen.
    Lichess behandelt sie getrennt, und die App tut es genauso. */
 const vorMatt=vor.matt!=null, nachMatt=nach.matt!=null;
 const eigen=v=>seite>0?v:-v;   /* aus Sicht des Ziehenden */
 if(vorMatt||nachMatt){
  const vm=vorMatt?eigen(vor.matt):null, nm=nachMatt?eigen(nach.matt):null;
  /* Ein Matt zugelassen. */
  if(!vorMatt&&nachMatt&&nm<0){
   const cp=eigen(vor.cp||0);
   return cp<-999?'ungenau':(cp<-700?'fehler':'grob');}
  /* Ein eigenes Matt verschenkt. */
  if(vorMatt&&vm>0&&(!nachMatt||nm<=0)){
   const cp=eigen(nach.cp||0);
   return cp>999?'ungenau':(cp>700?'fehler':'grob');}
  /* Matt bleibt Matt, nur langsamer: kein Vorwurf. */
  return '';}
 const a=schGewinnChance(eigen(vor.cp||0)), b=schGewinnChance(eigen(nach.cp||0));
 const verlust=a-b;
 if(verlust>=SCH_SCHWELLE.grob)return 'grob';
 if(verlust>=SCH_SCHWELLE.fehler)return 'fehler';
 if(verlust>=SCH_SCHWELLE.ungenau)return 'ungenau';
 return '';}

const SCH_URTEIL_TEXT={
 grob:{de:'Grober Fehler',en:'Blunder',fr:'Gaffe'},
 fehler:{de:'Fehler',en:'Mistake',fr:'Erreur'},
 ungenau:{de:'Ungenauigkeit',en:'Inaccuracy',fr:'Imprécision'},
 gut:{de:'Guter Zug',en:'Good move',fr:'Bon coup'},
 bester:{de:'Bester Zug',en:'Best move',fr:'Meilleur coup'},
 buch:{de:'Eröffnungszug',en:'Book move',fr:'Coup de théorie'},
 einzig:{de:'Einziger Zug',en:'Only move',fr:'Coup unique'},
 opfer:{de:'Starkes Opfer',en:'Strong sacrifice',fr:'Sacrifice fort'}};

/* Unter etwa 1000 wird das Kind nicht mit Ungenauigkeiten
   zugeschuettet; es sieht nur, was wirklich Material oder die Partie
   kostet. Die Grenze ist eine Entscheidung, keine Messung. */
function schUrteilZeigen(urteil,koennen){
 if(!urteil)return false;
 if(koennen>=1000)return true;
 return urteil!=='ungenau';}

/* ---- Die abgestufte Rueckmeldung ----
   Eine Engine-Zeile sagt, was besser war, nicht warum. Die Reihenfolge
   folgt der Rueckmeldungsforschung (Hattie und Timperley 2007; Kluger
   und DeNisi 1996 fanden, dass rund ein Drittel aller Rueckmeldungen
   die Leistung senkt, vor allem personenbezogene): erst die Stelle,
   dann die Frage, dann der Hinweis, zuletzt die Loesung. */
const SCH_HINWEISSTUFEN=['stelle','frage','motiv','figur','feld','loesung'];
function schHinweis(stufe,daten,spr){
 const X=(d,e,f)=>({de:d,en:e,fr:f}[spr]||d);
 switch(stufe){
  case 'stelle':return X('Hier gibt es etwas Besseres. Schau noch einmal.',
   'There is something better here. Look again.',
   'Il y a mieux ici. Regarde encore.');
  case 'frage':return X('Was droht Dein Gegner? Und was steht ungedeckt?',
   'What is your opponent threatening? And what is undefended?',
   'Que menace ton adversaire ? Et qu’est-ce qui n’est pas défendu ?');
  case 'motiv':return daten.motiv
   ?X('Das Motiv heisst ','The motif is called ','Le motif s’appelle ')+daten.motiv+'.'
   :X('Achte auf ungedeckte Figuren und auf den König.',
      'Watch for undefended pieces and the king.',
      'Attention aux pièces non défendues et au roi.');
  case 'figur':return daten.figur
   ?X('Die richtige Figur ist der ','The right piece is the ','La bonne pièce est le ')+daten.figur+'.'
   :'';
  case 'feld':return daten.feld
   ?X('Sie gehört nach ','It belongs on ','Elle va en ')+daten.feld+'.':'';
  default:return daten.loesung||'';}}

/* ---- Glicko-2 ----
   Nach Mark Glickman, «Example of the Glicko-2 system»
   (glicko.net/glicko/glicko2.pdf). Startwerte 1500 / 350 / 0.06.
   Benutzt fuer die Aufgaben und fuer die Partien, getrennt gefuehrt,
   weil die beiden Zahlen nachweislich auseinanderlaufen. */
const SCH_GL={start:1500,rd:350,sigma:0.06,tau:0.5,skala:173.7178};
function schGlicko(spieler,gegner){
 /* gegner: Liste von {r, rd, s} mit s = 1 Sieg, 0.5 remis, 0 Verlust. */
 const mu=(spieler.r-SCH_GL.start)/SCH_GL.skala, phi=spieler.rd/SCH_GL.skala;
 const sigma=spieler.sigma||SCH_GL.sigma;
 if(!gegner.length){
  const phiNeu=Math.sqrt(phi*phi+sigma*sigma);
  return {r:spieler.r,rd:Math.min(350,phiNeu*SCH_GL.skala),sigma};}
 const g=p=>1/Math.sqrt(1+3*p*p/(Math.PI*Math.PI));
 const E=(m,mj,pj)=>1/(1+Math.exp(-g(pj)*(m-mj)));
 let v=0, dsum=0;
 for(const o of gegner){
  const mj=(o.r-SCH_GL.start)/SCH_GL.skala, pj=(o.rd||50)/SCH_GL.skala;
  const e=E(mu,mj,pj), gg=g(pj);
  v+=gg*gg*e*(1-e);
  dsum+=gg*(o.s-e);}
 v=1/v;
 const delta=v*dsum;
 /* Die Volatilitaet nach Glickmans Algorithmus, Illinois-Verfahren. */
 const a=Math.log(sigma*sigma);
 const f=x=>{
  const ex=Math.exp(x), t1=ex*(delta*delta-phi*phi-v-ex)/(2*Math.pow(phi*phi+v+ex,2));
  return t1-(x-a)/(SCH_GL.tau*SCH_GL.tau);};
 let A=a, B;
 if(delta*delta>phi*phi+v)B=Math.log(delta*delta-phi*phi-v);
 else{let k=1;while(f(a-k*SCH_GL.tau)<0&&k<100)k++;B=a-k*SCH_GL.tau;}
 let fA=f(A), fB=f(B), n=0;
 while(Math.abs(B-A)>1e-6&&n++<100){
  const C=A+(A-B)*fA/(fB-fA), fC=f(C);
  if(fC*fB<=0){A=B;fA=fB;}else fA=fA/2;
  B=C;fB=fC;}
 const sigmaNeu=Math.exp(A/2);
 const phiStern=Math.sqrt(phi*phi+sigmaNeu*sigmaNeu);
 const phiNeu=1/Math.sqrt(1/(phiStern*phiStern)+1/v);
 const muNeu=mu+phiNeu*phiNeu*dsum;
 return {r:Math.round(muNeu*SCH_GL.skala+SCH_GL.start),
  rd:Math.max(30,Math.min(350,phiNeu*SCH_GL.skala)),
  sigma:sigmaNeu};}

/* Das Koennen wird nie als eine Zahl gezeigt, sondern als Bereich:
   95 Prozent liegen bei Glicko innerhalb von rund zwei RD. */
function schBereich(w){
 const d=Math.round(2*w.rd);
 return {von:Math.round(w.r-d),bis:Math.round(w.r+d),mitte:Math.round(w.r),spanne:d,
  sicher:w.rd<110};}

/* ---- Einordnung gegen anerkannte Massstaebe ----
   Die Klassen stammen von US Chess und dienen als Beschreibung, nicht
   als Umrechnung auf FIDE. Fuer FIDE gilt seit Maerz 2024 eine
   Untergrenze von 1400, darunter gibt es keine FIDE-Zahl. */
const SCH_KLASSEN=[
 {bis:399, de:'Erste Schritte',en:'First steps',fr:'Premiers pas'},
 {bis:599, de:'Anfänger',en:'Novice',fr:'Novice'},
 {bis:799, de:'Anfänger mit Übung',en:'Advanced novice',fr:'Novice avancé'},
 {bis:999, de:'Klasse F',en:'Class F',fr:'Classe F'},
 {bis:1199,de:'Klasse E',en:'Class E',fr:'Classe E'},
 {bis:1399,de:'Klasse D',en:'Class D',fr:'Classe D'},
 {bis:1599,de:'Klasse C',en:'Class C',fr:'Classe C'},
 {bis:1799,de:'Klasse B',en:'Class B',fr:'Classe B'},
 {bis:1999,de:'Klasse A',en:'Class A',fr:'Classe A'},
 {bis:2199,de:'Experte',en:'Expert',fr:'Expert'},
 {bis:2399,de:'Meisterstärke',en:'Master strength',fr:'Force de maître'},
 {bis:9999,de:'Grossmeisterstärke',en:'Grandmaster strength',fr:'Force de grand maître'}];
function schKlasse(r,spr){
 const k=SCH_KLASSEN.find(x=>r<=x.bis)||SCH_KLASSEN[SCH_KLASSEN.length-1];
 return k[spr]||k.de;}

/* ---- Altersvergleich ----
   Als Perzentilband innerhalb einer benannten Vergleichsgruppe, nie
   als bestanden oder nicht bestanden. Die Zahlen sind Medianwerte der
   US-Chess-Meisterschaft K-12 2025, wie sie von einer Schachschule
   zusammengestellt wurden; es sind Turnierkinder, also eine
   ausgelesene Gruppe, und keine Altersnorm. Genau das sagt die App
   auch. */
const SCH_ALTER=[
 {klasse:0,alter:6, median:264},{klasse:1,alter:7, median:591},
 {klasse:2,alter:8, median:742},{klasse:3,alter:9, median:860},
 {klasse:4,alter:10,median:971},{klasse:5,alter:11,median:1236},
 {klasse:6,alter:12,median:1310},{klasse:7,alter:13,median:1372},
 {klasse:8,alter:14,median:1434}];
function schAltersband(alter,r,spr){
 const X=(d,e,f)=>({de:d,en:e,fr:f}[spr]||d);
 const naechst=SCH_ALTER.reduce((a,b)=>Math.abs(b.alter-alter)<Math.abs(a.alter-alter)?b:a);
 const d=r-naechst.median;
 const lage=d>300?X('deutlich über','well above','nettement au-dessus')
  :d>100?X('über','above','au-dessus')
  :d>-100?X('im Bereich','around','autour')
  :d>-300?X('unter','below','au-dessous')
  :X('deutlich unter','well below','nettement au-dessous');
 return {median:naechst.median,lage,
  text:X('Der Mittelwert gleichaltriger Turnierkinder liegt bei etwa '+naechst.median+'. Du liegst '+lage+' davon. Turnierkinder sind eine ausgelesene Gruppe, kein Massstab für alle.',
   'The median for tournament children of this age is about '+naechst.median+'. You are '+lage+' that. Tournament children are a selected group, not a standard for everyone.',
   'La médiane des enfants de tournoi de cet âge est d’environ '+naechst.median+'. Tu es '+lage+'. Ce sont des enfants de tournoi, pas une norme générale.')};}

/* ---- Verteilte Wiederholung ----
   Echte Verteilung mit wachsenden Abstaenden, nicht die von Woodpecker
   und de la Maza vorgeschlagene Umkehrung. Nate Solon weist zu Recht
   darauf hin, dass dort die Abstaende schrumpfen statt zu wachsen. */
const SCH_WIEDER=[1,3,7,21,60];
function schNaechsteWiederholung(stand,richtig){
 const i=richtig?Math.min(SCH_WIEDER.length-1,(stand||0)+1):0;
 return {stand:i,tage:SCH_WIEDER[i]};}
