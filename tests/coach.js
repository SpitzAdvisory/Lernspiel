/* Der Coach. Geprueft wird, dass er aus den Protokollen genau das
   schliesst, was die Zahlen hergeben, und nicht mehr: keine Aussage
   unter der Mindestzahl, kein Urteil ueber das Kind, eine nahe Pruefung
   vor allem anderen, hoechstens zwei Vorschlaege aus einem Fach. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:900,height:900}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof viewCoach==='function'&&typeof coachMassnahmen==='function');

 /* Eine Werkbank: Protokolle lassen sich setzen, der Coach liest sie. */
 await pg.evaluate(()=>{
  S.lang='de';
  window.__logs=[];
  window.uniqLogs=()=>window.__logs;
  window.__kind=(zusatz)=>Object.assign({id:'c1',name:'Probe',avatar:'🐧',geb:'2014-03-14',schule:true},zusatz||{});
  window.__lauf=(tage,spiel,thema,n,richtig,lv)=>({id:'l'+Math.random(),
   started:new Date(Date.now()-tage*86400000).toISOString(),
   game:{id:spiel},players:[{id:'c1',gold:0,answered:n,correct:richtig}],
   answers:Array.from({length:n},(_,i)=>({player:'c1',topic:thema,lv:lv||2,
    correct:i<richtig,ms:4000}))});});

 /* ---------- Die Grenzen der Aussage ---------- */
 const grenzen=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  /* Fuenf Antworten liegen unter der Mindestzahl: kein Urteil. */
  __logs=[__lauf(1,'math-lp21','m1-add10',5,1)];
  const wenig=coachMassnahmen(p);
  /* Sechs genuegen, und bei einer Quote unter 60 ist es schwach. */
  __logs=[__lauf(1,'math-lp21','m1-add10',10,3)];
  const schwach=coachMassnahmen(p);
  /* Hohe Quote, genug Antworten: das sitzt. */
  __logs=[__lauf(1,'math-lp21','m1-add10',12,12,3)];
  const sitzt=coachMassnahmen(p);
  return {
   wenigMass:wenig.massnahmen.length,
   wenigDuenn:wenig.duenn.length,
   schwachMass:schwach.massnahmen.length,
   schwachArt:schwach.massnahmen[0]&&schwach.massnahmen[0].befund.art,
   sitztMass:sitzt.massnahmen.length,
   sitztListe:sitzt.sitzt.length};});
 pruef('Unter sechs Antworten gibt es keine Massnahme',grenzen.wenigMass===0,grenzen.wenigMass);
 pruef('Wenige Antworten erscheinen als dünne Daten',grenzen.wenigDuenn===1,grenzen.wenigDuenn);
 pruef('Eine tiefe Quote ergibt eine Massnahme',grenzen.schwachMass===1,grenzen.schwachMass);
 pruef('Und zwar als schwach',grenzen.schwachArt==='schwach',grenzen.schwachArt);
 pruef('Was sitzt, steht nicht unter den Massnahmen',grenzen.sitztMass===0,grenzen.sitztMass);
 pruef('Sondern unter dem, was sitzt',grenzen.sitztListe===1,grenzen.sitztListe);

 /* ---------- Verfall ---------- */
 const verfall=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  __logs=[__lauf(40,'math-lp21','m1-add10',12,12,3)];
  const alt=coachMassnahmen(p);
  __logs=[__lauf(5,'math-lp21','m1-add10',12,12,3)];
  const frisch=coachMassnahmen(p);
  return {altArt:alt.massnahmen[0]&&alt.massnahmen[0].befund.art,
   altTage:alt.massnahmen[0]&&alt.massnahmen[0].befund.tage,
   frischMass:frisch.massnahmen.length};});
 pruef('Ein sitzendes Thema verfällt nach drei Wochen',verfall.altArt==='verfallen',verfall.altArt);
 pruef('Und der Satz nennt die Tage',verfall.altTage>=39&&verfall.altTage<=41,verfall.altTage);
 pruef('Frisch Geübtes verfällt nicht',verfall.frischMass===0,verfall.frischMass);

 /* ---------- Zu leicht gewaehlt ---------- */
 const leicht=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  __logs=[__lauf(2,'math-lp21','m1-add10',12,12,1)];
  const e=coachMassnahmen(p);
  return {art:e.massnahmen[0]&&e.massnahmen[0].befund.art,
   satz:e.massnahmen[0]?coachSatz(e.massnahmen[0]):''};});
 pruef('Eine hohe Quote auf leichter Stufe gilt als zu leicht',leicht.art==='zuleicht',leicht.art);
 pruef('Der Satz rät zur höheren Stufe',/höher/.test(leicht.satz),leicht.satz.slice(0,60));

 /* ---------- Die Pruefung schlaegt alles ---------- */
 const pruefung=await pg.evaluate(()=>{
  const inDrei=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const spaet=new Date(Date.now()+30*86400000).toISOString().slice(0,10);
  const plan=planAusText('{"tage":[{"tag":1,"lektionen":[{"fach":"Englisch","niveau":"E"},{"fach":"Mathematik"}]}]}');
  const p=__kind({stundenplan:plan,
   pruefungen:[{id:'p1',d:inDrei,fach:'Englisch',niveau:'E',stoff:'Unit 3'}]});
  S.profiles=[p];
  /* Mathematik ist die schwaechere Stelle, Englisch die naehere. */
  __logs=[__lauf(1,'math-lp21','m1-add10',20,2),
   __lauf(1,'ow-english','ow-u3',20,12)];
  const nah=coachMassnahmen(p);
  const p2=__kind({stundenplan:plan,
   pruefungen:[{id:'p2',d:spaet,fach:'Englisch',niveau:'E',stoff:'Unit 3'}]});
  S.profiles=[p2];
  const fern=coachMassnahmen(p2);
  return {nahErst:nah.massnahmen[0]&&nah.massnahmen[0].fach,
   nahRang:nah.massnahmen[0]&&nah.massnahmen[0].rang,
   nahSatz:nah.massnahmen[0]?coachSatz(nah.massnahmen[0]):'',
   fernErst:fern.massnahmen[0]&&fern.massnahmen[0].fach,
   woche:(coachWoche(nah)||{}).tage||null,
   wocheFern:coachWoche(fern)};});
 pruef('Eine nahe Prüfung steht an erster Stelle',pruefung.nahErst==='Englisch',pruefung.nahErst);
 pruef('Sie trägt den höchsten Rang',pruefung.nahRang===0,pruefung.nahRang);
 pruef('Ihr Satz nennt die Tage bis zur Prüfung',/3 Tagen/.test(pruefung.nahSatz),pruefung.nahSatz.slice(0,60));
 pruef('Ohne nahe Prüfung entscheidet die Schwäche',pruefung.fernErst==='Mathematik',pruefung.fernErst);
 pruef('Der Wochenplan reicht bis zur Prüfung',pruefung.woche===3,pruefung.woche);
 pruef('Ohne Termin in Reichweite gibt es keinen Wochenplan',pruefung.wocheFern===null);

 /* ---------- Kein Fach füllt den Schirm ---------- */
 const verteilung=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  __logs=[];
  for(const th of ['m1-add10','m1-count','m1-compare','m1-decomp','m3-stellen'])
   __logs.push(__lauf(1,'math-lp21',th,10,2));
  __logs.push(__lauf(1,'ow-english','ow-u3',10,2));
  const e=coachMassnahmen(p);
  const je={};for(const m of e.massnahmen)je[m.fach]=(je[m.fach]||0)+1;
  return {anzahl:e.massnahmen.length,jeFach:je};});
 pruef('Höchstens zwei Vorschläge aus einem Fach',
  verteilung.jeFach['Mathematik']<=2,JSON.stringify(verteilung.jeFach));
 pruef('Und höchstens fünf insgesamt',verteilung.anzahl<=5,verteilung.anzahl);

 /* ---------- Was nicht gezaehlt wird ---------- */
 const nicht=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  const l=__lauf(1,'math-lp21','m1-add10',10,2);
  for(const a of l.answers)a.joke=true;
  __logs=[l];
  const spass=coachMassnahmen(p);
  const l2=__lauf(1,'math-lp21','m1-add10',10,2);
  for(const a of l2.answers)a.second=true;
  __logs=[l2];
  const zweit=coachMassnahmen(p);
  const l3=__lauf(90,'math-lp21','m1-add10',20,2);
  __logs=[l3];
  const alt=coachMassnahmen(p);
  return {spass:spass.zahlen.antworten,zweit:zweit.zahlen.antworten,
   altAntworten:alt.zahlen.antworten,altLaeufe:alt.zahlen.laeufe};});
 pruef('Spassfragen zählen nicht',nicht.spass===0,nicht.spass);
 pruef('Zweite Versuche zählen nicht',nicht.zweit===0,nicht.zweit);
 pruef('Was älter ist als das Fenster, zählt nicht',nicht.altAntworten===0,nicht.altAntworten);
 pruef('Und der Durchgang auch nicht',nicht.altLaeufe===0,nicht.altLaeufe);

 /* ---------- Fächer ohne Daten ---------- */
 const ohne=await pg.evaluate(()=>{
  const plan=planAusText('{"tage":[{"tag":1,"lektionen":[{"fach":"Englisch"},{"fach":"Französisch"},{"fach":"Mathematik"}]}]}');
  const p=__kind({stundenplan:plan});S.profiles=[p];
  __logs=[__lauf(1,'math-lp21','m1-add10',10,8)];
  const e=coachMassnahmen(p);
  return e.offenFach;});
 pruef('Fächer des Stundenplans ohne Daten werden benannt',
  ohne.includes('Englisch')&&ohne.includes('Französisch')&&!ohne.includes('Mathematik'),
  ohne.join(','));

 /* ---------- Der Schirm ---------- */
 const schirm=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  const fehler=[];
  __logs=[];
  try{viewCoach(p,{back:()=>{}});}catch(e){fehler.push('leer: '+e.message);}
  const leerText=document.body.textContent.includes(t('coachNochNichts').split('.')[0]);
  __logs=[__lauf(1,'math-lp21','m1-add10',10,3),__lauf(2,'ow-english','ow-u3',12,12,3)];
  try{viewCoach(p,{back:()=>{}});}catch(e){fehler.push('voll: '+e.message);}
  const txt=document.body.textContent;
  return {fehler,leerText,
   nenntGrundlage:txt.includes('Durchgänge'),
   nenntSchluss:txt.includes('Schluss daraus'),
   hatUebenKnopf:[...document.querySelectorAll('main button')].some(x=>x.textContent===t('coachUeben'))};});
 pruef('Der Schirm zeichnet sich in beiden Fällen',schirm.fehler.length===0,schirm.fehler.join(' | '));
 pruef('Ohne Daten sagt er das',schirm.leerText===true);
 pruef('Er nennt seine Grundlage',schirm.nenntGrundlage===true);
 pruef('Er kennzeichnet sein Urteil als Schluss',schirm.nenntSchluss===true);
 pruef('Jede Massnahme trägt einen Übungsknopf',schirm.hatUebenKnopf===true);

 /* ---------- Schweizer Schreibung und W-Wort-Regel ---------- */
 const texte=await pg.evaluate(()=>{
  const WW=['warum','wenn','was','wer','wo','wie','wann','welche','welcher','welches',
   'welchen','welchem','worum','weshalb','wem','wen','wobei','womit','wodurch','woraus','wofür'];
  const schlecht=[];
  for(const k of Object.keys(T.de).filter(x=>/^coach/.test(x))){
   for(const l of ['de','en','fr'])if(!((T[l]||{})[k]))schlecht.push(k+' fehlt in '+l);
   const v=String(T.de[k]);
   if(v.includes('ß'))schlecht.push(k+' scharfes s');
   if(/[„“]/.test(v))schlecht.push(k+' deutsche Anführungszeichen');
   for(const satz of v.split(/(?<=[.!?])\s+|\n/)){
    const s=satz.trim();if(!s)continue;
    const erstes=(s.match(/^[«»"'(\s]*([A-Za-zÄÖÜäöü]+)/)||[])[1];
    if(!erstes)continue;
    if(WW.includes(erstes.toLowerCase())&&!/\?[»")'\]\s]*$/.test(s))schlecht.push(k+': '+s.slice(0,40));}}
  return [...new Set(schlecht)];});
 pruef('Die Texte des Coachs sind vollständig und in Schweizer Schreibung',
  texte.length===0,texte.slice(0,3).join(' | '));

 for(const [s,n,x] of aus)console.log(s,n,x);
 if(perr.length)console.log('SEITENFEHLER:',perr.slice(0,3).join(' | '));
 const f=aus.filter(x=>x[0]==='FAIL').length;
 console.log(f||perr.length?'>>> NICHT BESTANDEN':'>>> alles bestanden');
 await b.close();srv.close();
 process.exit(f||perr.length?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
