/* ============================================================
   SPITZ Lernen — Schach: die Seiten
   ============================================================ */

function schSpr(){return S.lang||'de';}
function schX(d,e,f){return {de:d,en:e,fr:f}[schSpr()]||d;}

/* ---- Das Menü ---- */
function viewSchach(p){
 const stand=schStandVon(p);
 const spr=schSpr();
 const re=()=>{S.keepScroll=true;viewSchach(p);};
 const stufe=SCH_STUFE.find(x=>x.nr===stand.stufe)||SCH_STUFE[0];
 const ein=schEinstufung(stand,p,spr);
 const karte=(titel,text,fn,zusatz)=>h('button',{class:'card schkachel',onclick:fn},
  h('h3',{style:'margin:0 0 4px'},titel),
  h('div',{class:'small'},text),
  zusatz?h('div',{class:'small muted',style:'margin-top:4px'},zusatz):null);
 zeigeSeite(topbar(schX('Schach','Chess','Échecs'),{back:()=>viewGames(p),rerender:re}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('h2',{style:'margin:0 0 2px'},stufe.n[spr]||stufe.n.de),
    h('div',{class:'small'},stufe.text[spr]||stufe.text.de),
    h('div',{class:'small muted',style:'margin-top:6px'},
     schX('Dein Können: ','Your level: ','Ton niveau : ')+ein.partie.von+' bis '+ein.partie.bis+
     ' · '+ein.klasse+(ein.sicher?'':schX(' (noch unsicher)',' (still uncertain)',' (encore incertain)')))),
   karte(schX('Lektion','Lesson','Leçon'),
    schX('Zwanzig Minuten: Begriff, geführte Übung, eigene Übung, Partie, Nachbesprechung.',
     'Twenty minutes: concept, guided practice, own practice, game, review.',
     'Vingt minutes : notion, exercice guidé, exercice autonome, partie, bilan.'),
    ()=>schLektionStarten(p),
    schX('Lektion ','Lesson ','Leçon ')+(stand.lektion+1)+' von '+schLektionen(stand.stufe).length),
   karte(schX('Üben','Practice','S’exercer'),
    schX('Aufgaben, die zu Deinem Können passen. Was danebengeht, kommt wieder.',
     'Puzzles that match your level. What goes wrong comes back.',
     'Des exercices à ton niveau.'),
    ()=>schUebenStarten(p),
    schX('Aufgaben-Wertung ','Puzzle rating ','Classement ')+ein.aufgabe.mitte),
   karte(schX('Spielen','Play','Jouer'),
    schX('Gegen einen Gegner, der zu Dir passt — fest gewählt oder mitwachsend.',
     'Against an opponent that fits you — fixed or adaptive.',
     'Contre un adversaire à ta mesure.'),
    ()=>schSpielenWaehlen(p)),
   karte(schX('Strategie','Strategy','Stratégie'),
    schX('Dieselbe Stellung, zwei Pläne. Wähle, wie Tal oder wie Karpow zu spielen.',
     'The same position, two plans. Choose to play like Tal or like Karpov.',
     'La même position, deux plans.'),
    ()=>schStrategieStarten(p)),
   karte(schX('Sammlung','Collection','Collection'),
    schX('Berühmte Partien, ihre Spieler und ihre Eröffnungen. Mit den Fallen, die man kennen muss.',
     'Famous games, their players and their openings, with the traps you must know.',
     'Parties célèbres, leurs joueurs et leurs ouvertures.'),
    ()=>schSammlung(p)),
   karte(schX('Wörter','Words','Mots'),
    schX('Die Schachsprache in Deutsch, Englisch und Französisch.',
     'The language of chess in German, English and French.',
     'La langue des échecs en trois langues.'),
    ()=>schWoerter(p)),
   karte(schX('Mein Stand','My level','Mon niveau'),
    schX('Wo Du stehst, gemessen an anerkannten Massstäben — und was als Nächstes dran ist.',
     'Where you stand against accepted standards, and what comes next.',
     'Où tu en es et ce qui vient ensuite.'),
    ()=>schStandSeite(p))));}

/* ---- Üben: eine Aufgabe nach der anderen ---- */
async function schUebenStarten(p,motiv){
 const stand=schStandVon(p);
 const spr=schSpr();
 const a=await schAufgabeWaehlen(stand,motiv);
 if(!a){
  zeigeSeite(topbar(schX('Üben','Practice','S’exercer'),{back:()=>viewSchach(p)}),
   h('main',{class:'page stack'},h('section',{class:'card'},
    schX('Die Aufgaben konnten nicht geladen werden.',
     'The puzzles could not be loaded.','Les exercices n’ont pas pu être chargés.'))));
  return;}
 const A=schAufgabeStellen(a);
 let schritt=0, hinweisStufe=-1, fertig=false, versuche=0;
 const kopf=h('div',{class:'small'});
 const rueck=h('div',{class:'card',style:'min-height:56px'});
 const knoepfe=h('div',{class:'row'});
 const bauen=()=>{
  const B=schBrett(A.stellung,{seite:A.seite,ansicht:stand.ansicht,zugErlaubt:!fertig,
   beiZug:z=>pruefen(z),
   beiUmwandlung:liste=>umwandlungFragen(liste,z=>pruefen(z))});
  B.letztSetzen(A.vorzug);
  return B;};
 let B=bauen();
 const zeichnen=()=>{
  zeigeSeite(topbar(schX('Üben','Practice','S’exercer'),{back:()=>viewSchach(p)}),
   h('main',{class:'page stack'},
    h('section',{class:'card'},kopf,B.el,
     h('div',{class:'row',style:'margin-top:6px'},
      h('button',{class:'btn ghost small',onclick:()=>{B.ansichtWechseln(
        SCH_ANSICHT[(SCH_ANSICHT.findIndex(x=>x.id===B.ansicht)+1)%3].id);}},
       schX('Ansicht','View','Vue')),
      h('button',{class:'btn ghost small',onclick:()=>hinweisGeben()},
       schX('Hinweis','Hint','Indice')))),
    rueck,knoepfe));
  kopf.textContent=schX('Du bist ','You are ','Tu es ')+
   (A.seite>0?schX('Weiss','White','les Blancs'):schX('Schwarz','Black','les Noirs'))+
   ' · '+schX('Stärke ','Rating ','Niveau ')+a.r;};
 const motive=a.t.split(' ').filter(x=>SCH_BEGRIFF[x]);
 const hinweisGeben=()=>{
  hinweisStufe=Math.min(SCH_HINWEISSTUFEN.length-2,hinweisStufe+1);
  const soll=schAusUci(A.stellung,A.loesung[schritt]);
  const motiv=motive.length?(SCH_BEGRIFF[motive[0]][spr]||SCH_BEGRIFF[motive[0]].de):'';
  const daten={motiv,
   figur:soll?(SCH_NAME[spr]||SCH_NAME.de)[Math.abs(soll.figur)]:'',
   feld:soll?schName(soll.nach):''};
  rueck.replaceChildren(h('div',{},schHinweis(SCH_HINWEISSTUFEN[hinweisStufe],daten,spr)));
  if(hinweisStufe>=2&&soll)B.markieren([{feld:soll.von,farbe:SCH_FARBE.hinweis}]);};
 const pruefen=async z=>{
  if(fertig)return;
  versuche++;
  const soll=A.loesung[schritt];
  if(schUci(z)===soll||(soll&&schUci(z)===soll.slice(0,4)&&!z.um)){
   schZiehen(A.stellung,z);B.letztSetzen(z);schritt++;
   if(schritt>=A.loesung.length){
    fertig=true;B.sperren(true);
    await abschliessen(true);}
   else{
    const gegen=schAusUci(A.stellung,A.loesung[schritt]);
    if(gegen){schZiehen(A.stellung,gegen);B.letztSetzen(gegen);schritt++;}
    if(schritt>=A.loesung.length){fertig=true;B.sperren(true);await abschliessen(true);}
    else rueck.replaceChildren(h('div',{},schX('Richtig. Weiter.','Right. Go on.','Juste. Continue.')));}
   B.setzen(A.stellung);
   return;}
  /* Falsch: nicht die Lösung zeigen, sondern zurück und fragen. */
  B.markieren([{feld:z.nach,farbe:SCH_FARBE.fehler}]);
  rueck.replaceChildren(h('div',{},
   schX('Noch nicht. Was droht, und was steht ungedeckt?',
    'Not yet. What is threatened, and what is undefended?',
    'Pas encore. Qu’est-ce qui est menacé ?')));
  if(versuche>=3)hinweisGeben();};
 const abschliessen=async ok=>{
  const neu=schGlicko(stand.aufgabe,[{r:a.r,rd:60,s:ok?1:0}]);
  stand.aufgabe=neu;
  stand.gesehen=Object.assign({},stand.gesehen,{[a.i]:1});
  if(!ok&&motive.length){
   const f=Object.assign({},stand.fehlerArten);
   f[motive[0]]=(f[motive[0]]||0)+1;
   stand.fehlerArten=f;}
  const w=schNaechsteWiederholung(0,ok);
  if(!ok)stand.wiederholung=(stand.wiederholung||[]).concat([{i:a.i,faellig:Date.now()+w.tage*86400000}]).slice(-200);
  await schStandSichern(p,stand);
  const txt=ok?schX('Gelöst. ','Solved. ','Résolu. '):schX('Gelöst mit Hilfe. ','Solved with help. ','Résolu avec aide. ');
  rueck.replaceChildren(h('div',{},txt+schX('Deine Aufgaben-Wertung: ','Your puzzle rating: ','Ton classement : ')+Math.round(neu.r)),
   motive.length?h('div',{class:'small muted'},
    schX('Motiv: ','Motif: ','Motif : ')+(SCH_BEGRIFF[motive[0]][spr]||SCH_BEGRIFF[motive[0]].de)):null);
  knoepfe.replaceChildren(
   h('button',{class:'btn',onclick:()=>schUebenStarten(p,motiv)},schX('Nächste','Next','Suivant')),
   h('button',{class:'btn ghost',onclick:()=>viewSchach(p)},schX('Zurück','Back','Retour')));};
 zeichnen();
 rueck.replaceChildren(h('div',{},schX('Finde den besten Zug.','Find the best move.','Trouve le meilleur coup.')));}

/* Die Umwandlung: vier Figuren zur Wahl, nicht stillschweigend eine Dame. */
function umwandlungFragen(liste,weiter){
 const spr=schSpr();
 const feld=h('div',{class:'card'},
  h('div',{class:'small'},schX('Umwandeln in:','Promote to:','Promouvoir en :')),
  h('div',{class:'row'},...[SCH_D,SCH_T,SCH_L,SCH_S].map(u=>{
   const z=liste.find(x=>x.um===u);
   return z?h('button',{class:'btn small',onclick:()=>{feld.remove();weiter(z);}},
    (SCH_NAME[spr]||SCH_NAME.de)[u]):null;})));
 document.querySelector('#app .page').append(feld);}

/* ---- Spielen ---- */
function schSpielenWaehlen(p){
 const stand=schStandVon(p);
 const spr=schSpr();
 const ein=schEinstufung(stand,p,spr);
 const zeiten=SCH_ZEITEN.filter(z=>z.abStufe<=stand.stufe);
 let zeit=stand.zeit||'ohne';
 /* Mitwachsend: der Gegner zielt auf eine Erwartung von rund 45
    Prozent für das Kind. Nie während der Partie verstellt — das merkt
    man, und es zerstört das Vertrauen in die Zahl. */
 const passend=SCH_STUFEN.reduce((a,b)=>
  Math.abs(b.etwa-ein.partie.mitte)<Math.abs(a.etwa-ein.partie.mitte)?b:a);
 zeigeSeite(topbar(schX('Spielen','Play','Jouer'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Zeit','Time','Cadence')),
    h('div',{class:'row'},...zeiten.map(z=>h('button',
     {class:'btn small'+(zeit===z.id?'':' ghost'),onclick:e=>{
      zeit=z.id;
      e.target.parentNode.querySelectorAll('button').forEach(b=>b.className='btn small ghost');
      e.target.className='btn small';}},z.n[spr]||z.n.de))),
    h('div',{class:'small muted',style:'margin-top:4px'},
     schX('Die FIDE rechnet Grundzeit plus 60 mal Inkrement: bis 10 Minuten Blitz, unter 60 Schnellschach, ab 60 klassisch.',
      'FIDE counts base time plus 60 times the increment: up to 10 minutes blitz, under 60 rapid, from 60 classical.',
      'La FIDE compte le temps de base plus 60 fois l’incrément.'))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Gegner','Opponent','Adversaire')),
    h('button',{class:'btn',style:'width:100%;margin-bottom:8px',
     onclick:()=>schPartieStarten(p,passend.id,zeit,true)},
     schX('Mitwachsend — jetzt etwa ','Adaptive — currently about ','Adaptatif — environ ')+passend.etwa),
    h('div',{class:'small muted',style:'margin-bottom:8px'},
     schX('Der Gegner richtet sich nach jeder Partie neu aus, nie mitten darin.',
      'The opponent adjusts after each game, never during one.',
      'L’adversaire s’ajuste après chaque partie.')),
    h('div',{class:'row',style:'flex-wrap:wrap;gap:6px'},...SCH_STUFEN.map(s=>
     h('button',{class:'btn ghost small',onclick:()=>schPartieStarten(p,s.id,zeit,false)},
      (s.n[spr]||s.n.de)+' · '+s.etwa))),
    h('div',{class:'small muted',style:'margin-top:6px'},
     schX('Die Zahlen sind Schätzungen für diese Gegner, keine gemessenen Elo-Zahlen. Sie werden an Euren Ergebnissen nachkalibriert.',
      'These numbers are estimates for these opponents, not measured Elo. They are recalibrated against your results.',
      'Ces nombres sont des estimations, pas des Elo mesurés.')))));}

async function schPartieStarten(p,stufe,zeitId,mitwachsend){
 const stand=schStandVon(p);
 const spr=schSpr();
 const zeitDef=SCH_ZEITEN.find(z=>z.id===zeitId)||SCH_ZEITEN[0];
 const G=schStellung();
 const meineSeite=Math.random()<0.5?1:-1;
 const st=SCH_STUFEN.find(x=>x.id===stufe)||SCH_STUFEN[2];
 const uhr=schUhr(zeitDef.grund,zeitDef.inkr,{
  beiTakt:()=>uhrZeichnen(),
  beiAblauf:s=>beenden({ende:'zeit',sieger:-s})});
 const uhrEl=h('div',{class:'row',style:'justify-content:space-between;font-variant-numeric:tabular-nums'});
 const rueck=h('div',{class:'card',style:'min-height:52px'});
 const zugliste=h('div',{class:'small muted',style:'max-height:64px;overflow:auto'});
 let fertig=false, letzteBewertung=null, meineFehler=[];
 const B=schBrett(G,{seite:meineSeite,ansicht:stand.ansicht,zugErlaubt:true,
  beiZug:z=>meinZug(z),
  beiUmwandlung:l=>umwandlungFragen(l,z=>meinZug(z))});
 const uhrZeichnen=()=>{
  if(!zeitDef.grund){uhrEl.replaceChildren();return;}
  uhrEl.replaceChildren(
   h('span',{class:uhr.laeuft===-meineSeite?'schuhr an':'schuhr'},
    schX('Gegner','Opponent','Adversaire')+' '+uhr.text(-meineSeite)),
   h('span',{class:uhr.laeuft===meineSeite?'schuhr an':'schuhr'},
    schX('Du','You','Toi')+' '+uhr.text(meineSeite)));};
 const zeichnen=()=>{
  zeigeSeite(topbar(st.n[spr]||st.n.de,{back:()=>{uhr.stop();viewSchach(p);}}),
   h('main',{class:'page stack'},
    h('section',{class:'card'},uhrEl,B.el,
     h('div',{class:'row',style:'margin-top:6px'},
      h('button',{class:'btn ghost small',onclick:()=>B.ansichtWechseln(
       SCH_ANSICHT[(SCH_ANSICHT.findIndex(x=>x.id===B.ansicht)+1)%3].id)},
       schX('Ansicht','View','Vue')),
      h('button',{class:'btn ghost small',onclick:()=>{uhr.stop();beenden({ende:'aufgabe',sieger:-meineSeite});}},
       schX('Aufgeben','Resign','Abandonner')))),
    rueck,h('section',{class:'card'},zugliste)));
  uhrZeichnen();};
 const zugTexte=[];
 const listeZeichnen=()=>{
  zugliste.textContent=zugTexte.map((z,i)=>(i%2?'':(1+i/2)+'. ')+z).join(' ');};
 async function meinZug(z){
  if(fertig||G.amZug!==meineSeite)return;
  const vorher=schFen(G);
  const vorBew=letzteBewertung||await schBewertung(vorher,10);
  zugTexte.push(schSan(G,z,spr));
  schZiehen(G,z);B.letztSetzen(z);B.setzen(G);listeZeichnen();
  if(zeitDef.grund)uhr.gezogen(meineSeite);
  const nachBew=await schBewertung(schFen(G),10);
  if(vorBew&&nachBew){
   const u=schUrteil(vorBew,nachBew,meineSeite);
   letzteBewertung=nachBew;
   if(schUrteilZeigen(u,stand.partie.r)){
    meineFehler.push({u,fen:vorher,besser:vorBew.bester});
    const S0=schStellung(vorher);
    const bz=vorBew.bester?schAusUci(S0,vorBew.bester):null;
    const motiv=bz?schMotivErkennen(S0,bz):'';
    rueck.replaceChildren(
     h('div',{},(SCH_URTEIL_TEXT[u][spr]||SCH_URTEIL_TEXT[u].de)+'. '+
      schX('Schau Dir die Stelle nachher noch einmal an.',
       'Look at that moment again afterwards.','Revois ce moment ensuite.')),
     motiv&&SCH_BEGRIFF[motiv]?h('div',{class:'small muted'},
      schX('Es ging um: ','It was about: ','Il s’agissait de : ')+
      (SCH_BEGRIFF[motiv][spr]||SCH_BEGRIFF[motiv].de)):null);}
   else rueck.replaceChildren();}
  const stnd=schStand(G);
  if(stnd.ende)return beenden(stnd);
  await gegnerZug();}
 async function gegnerZug(){
  if(fertig)return;
  B.sperren(true);
  await new Promise(r=>setTimeout(r,250));
  const z=await schGegnerZug(G,stufe);
  if(!z)return beenden(schStand(G));
  zugTexte.push(schSan(G,z,spr));
  schZiehen(G,z);B.letztSetzen(z);B.setzen(G);listeZeichnen();
  if(zeitDef.grund)uhr.gezogen(-meineSeite);
  letzteBewertung=await schBewertung(schFen(G),10);
  B.sperren(false);
  const stnd=schStand(G);
  if(stnd.ende)return beenden(stnd);}
 async function beenden(stnd){
  if(fertig)return;
  fertig=true;uhr.stop();B.sperren(true);
  const ergebnis=stnd.sieger===0?0.5:(stnd.sieger===meineSeite?1:0);
  const neu=schGlicko(stand.partie,[{r:st.etwa,rd:80,s:ergebnis}]);
  stand.partie=neu;stand.partien=(stand.partien||0)+1;
  for(const f of meineFehler){
   const S0=schStellung(f.fen);
   const bz=f.besser?schAusUci(S0,f.besser):null;
   const m=bz?schMotivErkennen(S0,bz):'';
   if(m&&SCH_BEGRIFF[m]){
    const fa=Object.assign({},stand.fehlerArten);
    fa[m]=(fa[m]||0)+1;stand.fehlerArten=fa;}}
  await schStandSichern(p,stand);
  const wie={matt:schX('Schachmatt','Checkmate','Échec et mat'),
   patt:schX('Patt','Stalemate','Pat'),
   zeit:schX('Zeit abgelaufen','Time out','Temps écoulé'),
   aufgabe:schX('Aufgegeben','Resigned','Abandon'),
   tot:schX('Tote Stellung','Dead position','Position morte'),
   fuenffach:schX('Fünffache Wiederholung','Fivefold repetition','Quintuple répétition'),
   '75zuege':schX('75-Züge-Regel','75-move rule','Règle des 75 coups')}[stnd.ende]||stnd.ende;
  rueck.replaceChildren(
   h('div',{},wie+' — '+(ergebnis===1?schX('Du gewinnst.','You win.','Tu gagnes.')
    :ergebnis===0?schX('Dein Gegner gewinnt.','Your opponent wins.','Ton adversaire gagne.')
    :schX('Remis.','Draw.','Nulle.'))),
   h('div',{class:'small muted'},schX('Deine Partien-Wertung: ','Your game rating: ','Ton classement : ')+
    Math.round(neu.r)+' ± '+Math.round(2*neu.rd)),
   meineFehler.length?h('div',{class:'small',style:'margin-top:6px'},
    schX('Fehler zum Nachschauen: ','Errors to review: ','Erreurs à revoir : ')+meineFehler.length):null,
   h('div',{class:'row',style:'margin-top:8px'},
    meineFehler.length?h('button',{class:'btn',onclick:()=>schNachbesprechung(p,meineFehler)},
     schX('Nachbesprechung','Review','Bilan')):null,
    h('button',{class:'btn ghost',onclick:()=>viewSchach(p)},schX('Fertig','Done','Terminé'))));}
 zeichnen();
 rueck.replaceChildren(h('div',{},
  schX('Du spielst ','You play ','Tu joues ')+
  (meineSeite>0?schX('Weiss','White','les Blancs'):schX('Schwarz','Black','les Noirs'))+'.'));
 letzteBewertung=await schBewertung(schFen(G),10);
 if(zeitDef.grund)uhr.start(1);
 if(meineSeite<0)await gegnerZug();}

/* ---- Die Nachbesprechung ----
   Die Stelle, die Frage, der Hinweis, erst dann die Lösung. Nie die
   Engine-Zeile zuerst. */
function schNachbesprechung(p,fehler,i){
 const spr=schSpr();
 i=i||0;
 const f=fehler[i];
 if(!f)return viewSchach(p);
 const S0=schStellung(f.fen);
 const bz=f.besser?schAusUci(S0,f.besser):null;
 let stufe=0;
 const rueck=h('div',{class:'card',style:'min-height:60px'});
 const B=schBrett(S0,{seite:S0.amZug,ansicht:'oben',zugErlaubt:true,
  beiZug:z=>{
   if(bz&&schUci(z)===schUci(bz)){
    rueck.replaceChildren(h('div',{},schX('Genau der. ','That is the one. ','C’est celui-là. ')+
     (SCH_URTEIL_TEXT.bester[spr]||'')));
    B.sperren(true);}
   else rueck.replaceChildren(h('div',{},schX('Nicht ganz. Noch einmal.','Not quite. Try again.','Pas tout à fait.')));},
  beiUmwandlung:l=>umwandlungFragen(l,z=>{})});
 const motiv=bz?schMotivErkennen(S0,bz):'';
 const weiter=()=>{
  stufe++;
  const daten={motiv:motiv&&SCH_BEGRIFF[motiv]?(SCH_BEGRIFF[motiv][spr]||SCH_BEGRIFF[motiv].de):'',
   figur:bz?(SCH_NAME[spr]||SCH_NAME.de)[Math.abs(bz.figur)]:'',
   feld:bz?schName(bz.nach):'',
   loesung:bz?schSan(S0,bz,spr):''};
  rueck.replaceChildren(h('div',{},schHinweis(SCH_HINWEISSTUFEN[Math.min(stufe,5)],daten,spr)));
  if(stufe>=5&&bz){B.pfeilen([{von:bz.von,nach:bz.nach}]);B.sperren(true);}};
 zeigeSeite(topbar(schX('Nachbesprechung','Review','Bilan'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('div',{class:'small'},schX('Stelle ','Position ','Position ')+(i+1)+'/'+fehler.length+
     ' · '+(SCH_URTEIL_TEXT[f.u][spr]||SCH_URTEIL_TEXT[f.u].de)),
    B.el),
   rueck,
   h('div',{class:'row'},
    h('button',{class:'btn ghost',onclick:weiter},schX('Hinweis','Hint','Indice')),
    i+1<fehler.length?h('button',{class:'btn',onclick:()=>schNachbesprechung(p,fehler,i+1)},
     schX('Nächste Stelle','Next position','Position suivante'))
    :h('button',{class:'btn',onclick:()=>viewSchach(p)},schX('Fertig','Done','Terminé')))));
 rueck.replaceChildren(h('div',{},schHinweis('stelle',{},spr)));}

/* ---- Strategie: zwei Pläne ---- */
function schStrategieStarten(p,i){
 const spr=schSpr();
 i=i||0;
 const auf=SCH_PLANSPIEL[i%SCH_PLANSPIEL.length];
 const S0=schStellung(auf.fen);
 let plan=null;
 const rueck=h('div',{class:'card',style:'min-height:56px'});
 const B=schBrett(S0,{seite:S0.amZug,ansicht:'oben',zugErlaubt:false,
  beiZug:z=>{
   if(!plan)return;
   const treffer=schPlanTreffer(S0,z,plan,spr);
   const sp=SCH_SPIELER.find(x=>x.id===plan.spieler);
   rueck.replaceChildren(
    h('div',{},treffer
     ?schX('Das dient dem Plan. ','That serves the plan. ','Cela sert le plan. ')+schSan(S0,z,spr)
     :schX('Dieser Zug gehört zu einem anderen Plan. ','That move belongs to another plan. ','Ce coup relève d’un autre plan. ')+schSan(S0,z,spr)),
    sp?h('div',{class:'small muted',style:'margin-top:4px'},(sp.lehre[spr]||sp.lehre.de)):null,
    h('div',{class:'row',style:'margin-top:6px'},
     h('button',{class:'btn ghost small',onclick:()=>{rueck.replaceChildren();B.sperren(false);}},
      schX('Noch einmal','Again','Encore')),
     h('button',{class:'btn small',onclick:()=>schStrategieStarten(p,i+1)},
      schX('Nächste Stellung','Next position','Position suivante'))));
   B.sperren(true);},
  beiUmwandlung:l=>umwandlungFragen(l,()=>{})});
 zeigeSeite(topbar(schX('Strategie','Strategy','Stratégie'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},h('div',{class:'small'},auf.frage[spr]||auf.frage.de),B.el),
   h('section',{class:'card'},
    h('div',{class:'row',style:'flex-direction:column;gap:6px;align-items:stretch'},
     ...auf.plaene.map(pl=>{
      const sp=SCH_SPIELER.find(x=>x.id===pl.spieler);
      return h('button',{class:'btn ghost',style:'text-align:left',onclick:e=>{
       plan=pl;B.sperren(false);
       rueck.replaceChildren(h('div',{},
        schX('Gewählt: ','Chosen: ','Choisi : ')+(pl.n[spr]||pl.n.de)+'. '+
        schX('Jetzt zieh so.','Now move accordingly.','Maintenant joue en conséquence.')));}},
       h('div',{},pl.n[spr]||pl.n.de),
       h('div',{class:'small muted'},pl.text[spr]||pl.text.de),
       sp?h('div',{class:'small muted'},sp.n+', '+sp.jahre):null);}))),
   rueck));}

/* ---- Die Sammlung ---- */
function schSammlung(p){
 const spr=schSpr();
 zeigeSeite(topbar(schX('Sammlung','Collection','Collection'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Partien','Games','Parties')),
    ...SCH_PARTIEN.map(g=>h('button',{class:'btn ghost',style:'width:100%;text-align:left;margin-bottom:6px',
     onclick:()=>schPartieZeigen(p,g.id)},
     h('div',{},g.n[spr]||g.n.de),
     h('div',{class:'small muted'},g.weiss+' – '+g.schwarz+', '+g.ort+' '+g.jahr)))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Spieler','Players','Joueurs')),
    ...SCH_SPIELER.map(s=>h('details',{class:'schportrait'},
     h('summary',{},s.n+' · '+s.jahre),
     h('div',{class:'small'},s.stil[spr]||s.stil.de),
     h('div',{class:'small',style:'margin-top:4px'},s.lehre[spr]||s.lehre.de),
     h('div',{class:'small muted',style:'margin-top:4px'},
      schX('Eröffnung: ','Opening: ','Ouverture : ')+s.eroeffnung)))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 2px'},schX('Fallen','Traps','Pièges')),
    h('div',{class:'small muted',style:'margin-bottom:6px'},
     schX('Die einen lernt man, um sie zu kennen. Die anderen nur, um sie abzuwehren.',
      'Some are learned to know them. Others only to defend against them.',
      'Certains pour les connaître, d’autres pour s’en défendre.')),
    ...SCH_FALLEN.map(f=>h('details',{class:'schportrait'},
     h('summary',{},(f.n[spr]||f.n.de)+(f.lehren?'':' · '+schX('nur abwehren','defend only','parer seulement'))),
     f.zuege?h('div',{class:'small',style:'font-variant-numeric:tabular-nums'},f.zuege):null,
     h('div',{class:'small muted',style:'margin-top:4px'},f.lehre[spr]||f.lehre.de),
     f.zuege?h('button',{class:'btn ghost small',style:'margin-top:4px',
      onclick:()=>schZugfolgeZeigen(p,f.n[spr]||f.n.de,f.zuege)},
      schX('Ansehen','Watch','Voir')):null)))));}

/* Eine Partie Zug um Zug. */
function schPartieZeigen(p,id){
 const g=SCH_PARTIEN.find(x=>x.id===id);
 if(!g)return schSammlung(p);
 const spr=schSpr();
 schZugfolgeZeigen(p,g.n[spr]||g.n.de,g.zuege,
  (g.worauf[spr]||g.worauf.de)+' — '+g.weiss+' gegen '+g.schwarz+', '+g.ort+' '+g.jahr);}

function schZugfolgeZeigen(p,titel,zugtext,erklaerung){
 const spr=schSpr();
 const zuege=zugtext.trim().split(/\s+/);
 const S0=schStellung();
 const verlauf=[];
 for(const t of zuege){
  const z=schAusSan(S0,t,'de');
  if(!z)break;
  verlauf.push({san:schSan(S0,z,spr),zug:z,fen:schFen(S0)});
  schZiehen(S0,z);}
 let i=0;
 const Z=schStellung();
 const B=schBrett(Z,{seite:1,ansicht:'oben',zugErlaubt:false});
 const info=h('div',{class:'small',style:'min-height:34px'});
 const setzen=()=>{
  const neu=schStellung();
  for(let k=0;k<i;k++)schZiehen(neu,schAusUci(neu,schUci(verlauf[k].zug)));
  B.setzen(neu);
  B.letztSetzen(i>0?verlauf[i-1].zug:null);
  info.textContent=i>0?(Math.ceil(i/2)+'. '+(i%2?'':'… ')+verlauf[i-1].san):
   schX('Anfangsstellung','Starting position','Position de départ');};
 zeigeSeite(topbar(titel,{back:()=>schSammlung(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},B.el,info,
    h('div',{class:'row',style:'margin-top:6px'},
     h('button',{class:'btn ghost small',onclick:()=>{i=0;setzen();}},'|◀'),
     h('button',{class:'btn ghost small',onclick:()=>{if(i>0){i--;setzen();}}},'◀'),
     h('button',{class:'btn small',onclick:()=>{if(i<verlauf.length){i++;setzen();}}},'▶'),
     h('button',{class:'btn ghost small',onclick:()=>{i=verlauf.length;setzen();}},'▶|'),
     h('button',{class:'btn ghost small',onclick:()=>B.ansichtWechseln(
      SCH_ANSICHT[(SCH_ANSICHT.findIndex(x=>x.id===B.ansicht)+1)%3].id)},schX('Ansicht','View','Vue')))),
   erklaerung?h('section',{class:'card'},h('div',{class:'small'},erklaerung)):null));
 setzen();}

/* ---- Wörter ---- */
function schWoerter(p){
 const spr=schSpr();
 const zeile=(a,b,c)=>h('tr',{},h('td',{},a),h('td',{},b),h('td',{},c));
 zeigeSeite(topbar(schX('Wörter','Words','Mots'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Die Figuren','The pieces','Les pièces')),
    h('table',{class:'schtab'},h('tbody',{},
     ...[6,5,4,3,2,1].map(f=>zeile(
      SCH_NAME.de[f]+' ('+(SCH_BUCH.de[f]||'–')+')',
      SCH_NAME.en[f]+' ('+(SCH_BUCH.en[f]||'–')+')',
      SCH_NAME.fr[f]+' ('+(SCH_BUCH.fr[f]||'–')+')'))))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Die Begriffe','The terms','Les termes')),
    h('table',{class:'schtab'},h('tbody',{},
     ...Object.values(SCH_BEGRIFF).map(b=>zeile(b.de,b.en,b.fr))))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 2px'},schX('Deutsche Wörter, die alle benutzen','German words everyone uses','Des mots allemands universels')),
    h('div',{class:'small muted',style:'margin-bottom:6px'},
     schX('Diese Wörter heissen in jeder Sprache gleich.','These words are the same in every language.',
      'Ces mots sont les mêmes partout.')),
    ...SCH_LEHNWORT.map(l=>h('div',{style:'margin-bottom:6px'},
     h('b',{},l.w),h('div',{class:'small'},l[spr]||l.de)))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 2px'},schX('Felder ansagen','Naming squares','Nommer les cases')),
    h('div',{class:'small muted',style:'margin-bottom:6px'},
     schX('Nach Anhang D der FIDE-Regeln, ursprünglich für sehbehinderte Spieler.',
      'From Appendix D of the FIDE Laws, originally for visually impaired players.',
      'Annexe D des règles FIDE.')),
    h('div',{class:'small'},Object.entries(SCH_BUCHSTABEN).map(([k,v])=>k+' — '+v).join(' · ')))));}

/* ---- Mein Stand ---- */
function schStandSeite(p){
 const spr=schSpr();
 const stand=schStandVon(p);
 const ein=schEinstufung(stand,p,spr);
 zeigeSeite(topbar(schX('Mein Stand','My level','Mon niveau'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Partien','Games','Parties')),
    h('div',{style:'font-size:1.4rem'},ein.partie.von+' – '+ein.partie.bis),
    h('div',{class:'small muted'},ein.klasse+' · '+ein.partien+' '+schX('Partien','games','parties')),
    h('div',{class:'small muted',style:'margin-top:4px'},
     schX('Gezeigt wird ein Bereich und keine einzelne Zahl: bei Glicko liegen 95 Prozent innerhalb von zwei Streuungen.',
      'A range is shown, not a single number: with Glicko, 95 per cent lie within two deviations.',
      'Une fourchette, pas un nombre.'))),
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Aufgaben','Puzzles','Exercices')),
    h('div',{style:'font-size:1.4rem'},ein.aufgabe.von+' – '+ein.aufgabe.bis),
    h('div',{class:'small muted'},
     schX('Aufgaben- und Partienwertung laufen auseinander. Darum steht hier keine gemittelte Zahl.',
      'Puzzle and game ratings diverge, so no average is shown.',
      'Les deux classements divergent.'))),
   ein.alter?h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Im Vergleich','In comparison','En comparaison')),
    h('div',{class:'small'},ein.alter.text)):null,
   h('section',{class:'card'},
    h('h3',{style:'margin:0 0 6px'},schX('Woran wir arbeiten','What we work on','Ce qu’on travaille')),
    h('div',{class:'small'},schMassnahme(stand,spr)),
    h('button',{class:'btn',style:'margin-top:8px',onclick:()=>{
     const arten=Object.entries(stand.fehlerArten||{}).sort((a,b)=>b[1]-a[1]);
     schUebenStarten(p,arten.length?arten[0][0]:null);}},
     schX('Genau das üben','Practise exactly that','Travailler cela')))));}

/* ---- Die Lektion ---- */
function schLektionStarten(p){
 const spr=schSpr();
 const stand=schStandVon(p);
 const lektionen=schLektionen(stand.stufe);
 const L=lektionen[Math.min(stand.lektion,lektionen.length-1)];
 const stufe=SCH_STUFE.find(x=>x.nr===stand.stufe);
 let teil=0;
 const inhalt=h('div',{});
 const fortschritt=h('div',{class:'row',style:'gap:4px;margin-bottom:8px'});
 const zeichnenTeile=()=>{
  fortschritt.replaceChildren(...SCH_LEKTIONSTEILE.map((x,i)=>
   h('span',{class:'schteil'+(i===teil?' an':i<teil?' fertig':'')},
    (x[spr]||x.de)+' · '+x.min+'′')));};
 const weiter=async()=>{
  teil++;
  if(teil>=SCH_LEKTIONSTEILE.length){
   stand.lektion=Math.min(lektionen.length,stand.lektion+1);
   if(stand.lektion>=lektionen.length&&stand.stufe<SCH_STUFE.length-1){
    stand.stufe++;stand.lektion=0;}
   stand.stunden=(stand.stunden||0)+1;
   await schStandSichern(p,stand);
   return viewSchach(p);}
  zeichnenInhalt();};
 const zeichnenInhalt=()=>{
  zeichnenTeile();
  const art=SCH_LEKTIONSTEILE[teil].id;
  const b=L.begriff;
  if(art==='begriff'){
   inhalt.replaceChildren(
    h('h3',{style:'margin:0 0 4px'},b?(b[spr]||b.de):(stufe.n[spr]||stufe.n.de)),
    h('div',{class:'small'},b&&b.erkl?(b.erkl[spr]||b.erkl.de):(stufe.text[spr]||stufe.text.de)),
    h('div',{class:'small muted',style:'margin-top:8px'},
     schX('Sag Dir selbst, was das heisst, bevor Du weitergehst.',
      'Say what that means in your own words before going on.',
      'Dis-le avec tes mots avant de continuer.')),
    h('button',{class:'btn',style:'margin-top:10px',onclick:weiter},
     schX('Verstanden','Understood','Compris')));}
  else if(art==='gefuehrt'||art==='eigen'){
   inhalt.replaceChildren(h('div',{class:'small'},
    art==='gefuehrt'
    ?schX('Zuerst mit Hilfe: Du darfst jederzeit einen Hinweis holen.',
      'First with help: you may ask for a hint at any time.','D’abord avec de l’aide.')
    :schX('Jetzt allein. Begründe Deine Wahl, bevor Du ziehst.',
      'Now on your own. Give your reason before you move.','Maintenant seul.')),
    h('button',{class:'btn',style:'margin-top:10px',onclick:()=>{
     stand.lektionTeil=teil;schStandSichern(p,stand);
     schUebenStarten(p,L.thema);}},schX('Aufgaben','Puzzles','Exercices')),
    h('button',{class:'btn ghost',style:'margin-top:6px',onclick:weiter},
     schX('Weiter','Continue','Continuer')));}
  else if(art==='partie'){
   inhalt.replaceChildren(h('div',{class:'small'},
    schX('Eine kurze Partie gegen einen Gegner auf Deiner Höhe.',
     'A short game against an opponent at your level.','Une partie courte.')),
    h('button',{class:'btn',style:'margin-top:10px',onclick:()=>{
     const ein=schEinstufung(stand,p,spr);
     const passend=SCH_STUFEN.reduce((a,x)=>
      Math.abs(x.etwa-ein.partie.mitte)<Math.abs(a.etwa-ein.partie.mitte)?x:a);
     schPartieStarten(p,passend.id,stand.zeit||'ohne',true);}},
     schX('Spielen','Play','Jouer')),
    h('button',{class:'btn ghost',style:'margin-top:6px',onclick:weiter},
     schX('Weiter','Continue','Continuer')));}
  else{
   const m=schMassnahme(stand,spr);
   inhalt.replaceChildren(
    h('h3',{style:'margin:0 0 4px'},schX('Was heute hängen bleibt','What stays from today','Ce qui reste'),''),
    h('div',{class:'small'},b?(b[spr]||b.de):(stufe.text[spr]||stufe.text.de)),
    h('div',{class:'small muted',style:'margin-top:6px'},m),
    h('button',{class:'btn',style:'margin-top:10px',onclick:weiter},
     schX('Lektion abschliessen','Finish the lesson','Terminer la leçon')));}};
 zeigeSeite(topbar(schX('Lektion','Lesson','Leçon'),{back:()=>viewSchach(p)}),
  h('main',{class:'page stack'},
   h('section',{class:'card'},
    h('div',{class:'small muted'},(stufe.n[spr]||stufe.n.de)+' · '+
     schX('Lektion ','Lesson ','Leçon ')+(stand.lektion+1)),
    fortschritt,inhalt)));
 zeichnenInhalt();}
