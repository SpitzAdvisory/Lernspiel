/* Stundenplan, Noten mit Niveau, Prüfungen.
   Geprueft wird: dass aus der Antwort der Erkennung nur gueltige Zeilen
   werden, dass die Faecher der Noten und der Pruefungen aus dem eigenen
   Plan kommen, dass eine Note ihr Niveau traegt und dass ein Schnitt nie
   ueber zwei Niveaus hinweg gerechnet wird. */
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
 await pg.waitForFunction(()=>typeof planAusText==='function'&&typeof viewStundenplan==='function');

 /* ---------- Was aus der Antwort der Erkennung wird ---------- */
 const lesen=await pg.evaluate(()=>{
  const gut='{"tage":[{"tag":1,"lektionen":['
   +'{"von":"08:00","bis":"08:45","fach":"Englisch","niveau":"E","zimmer":"K12","lehrperson":"Meier"},'
   +'{"von":"8.50","bis":"09:35","fach":"Mathematik"}]},'
   +'{"tag":3,"lektionen":[{"von":"10:00","fach":"Deutsch"}]}]}';
  const a=planAusText(gut);
  const mitZaun=planAusText('```json\n'+gut+'\n```');
  const mitRand=planAusText('Hier ist der Plan: '+gut+' Mehr habe ich nicht.');
  return {
   tage:a?a.tage.length:0,
   lektionen:a?a.tage.reduce((n,t)=>n+t.lektionen.length,0):0,
   zeitNormiert:a?a.tage[0].lektionen[1].von:'',
   niveau:a?a.tage[0].lektionen[0].niveau:'',
   zimmer:a?a.tage[0].lektionen[0].zimmer:'',
   erfasst:!!(a&&a.erfasst),
   zaun:mitZaun?mitZaun.tage.length:0,
   rand:mitRand?mitRand.tage.length:0,
   kaputt:planAusText('Das ist kein Plan.'),
   leer:planAusText('{"tage":[]}'),
   nichts:planAusText(''),
   /* Ein Tag ausserhalb der Woche, eine Lektion ohne Fach und ein
      erfundenes Niveau fallen heraus statt geraten zu werden. */
   schmutz:(()=>{const x=planAusText('{"tage":[{"tag":9,"lektionen":[{"fach":"X"}]},'
     +'{"tag":2,"lektionen":[{"fach":""},{"fach":"Sport","niveau":"Z"},{"fach":"Musik","von":"25:00"}]}]}');
    return x?{tage:x.tage.length,lek:x.tage[0].lektionen.length,
     niveau:x.tage[0].lektionen[0].niveau,zeit:x.tage[0].lektionen[1].von}:null;})()};});
 pruef('Beide Tage werden gelesen',lesen.tage===2,lesen.tage);
 pruef('Alle drei Lektionen werden gelesen',lesen.lektionen===3,lesen.lektionen);
 pruef('Eine Zeit mit Punkt wird zur Uhrzeit',lesen.zeitNormiert==='08:50',lesen.zeitNormiert);
 pruef('Das Niveau kommt mit',lesen.niveau==='E',lesen.niveau);
 pruef('Das Zimmer kommt mit',lesen.zimmer==='K12',lesen.zimmer);
 pruef('Der Plan trägt sein Erfassungsdatum',lesen.erfasst===true);
 pruef('Ein Codezaun stört nicht',lesen.zaun===2,lesen.zaun);
 pruef('Text um die Antwort herum stört nicht',lesen.rand===2,lesen.rand);
 pruef('Eine Antwort ohne Plan gibt nichts',lesen.kaputt===null);
 pruef('Ein leerer Plan gibt nichts',lesen.leer===null);
 pruef('Eine leere Antwort gibt nichts',lesen.nichts===null);
 pruef('Ein Tag ausserhalb der Woche fällt heraus',lesen.schmutz&&lesen.schmutz.tage===1,
  lesen.schmutz&&lesen.schmutz.tage);
 pruef('Eine Lektion ohne Fach fällt heraus',lesen.schmutz&&lesen.schmutz.lek===2,
  lesen.schmutz&&lesen.schmutz.lek);
 pruef('Ein erfundenes Niveau fällt heraus',lesen.schmutz&&lesen.schmutz.niveau==='',
  lesen.schmutz&&lesen.schmutz.niveau);
 pruef('Eine unmögliche Uhrzeit fällt heraus',lesen.schmutz&&lesen.schmutz.zeit==='',
  lesen.schmutz&&lesen.schmutz.zeit);

 /* ---------- Die Fächer kommen aus dem eigenen Plan ---------- */
 const faecher=await pg.evaluate(()=>{
  const plan=planAusText('{"tage":[{"tag":1,"lektionen":['
   +'{"fach":"Englisch","niveau":"E"},{"fach":"Mathematik"},{"fach":"Englisch"}]}]}');
  const mit={id:'a',stundenplan:plan};
  const ohne={id:'b'};
  return {
   eigen:planFaecher(mit).map(x=>x.fach+'/'+x.niveau),
   schul:schulFaecher(mit).map(x=>x.fach),
   rueckfall:schulFaecher(ohne).map(x=>x.fach),
   kantonal:NOTE_FAECHER.slice(0,2),
   niveauVon:niveauVon(mit,'Englisch'),
   niveauOhne:niveauVon(mit,'Mathematik'),
   beschriftet:fachMitNiveau('Englisch','E'),
   ohneNiveau:fachMitNiveau('Mathematik','')};});
 pruef('Jedes Fach steht genau einmal, mit seinem Niveau',
  JSON.stringify(faecher.eigen)==='["Englisch/E","Mathematik/"]',JSON.stringify(faecher.eigen));
 pruef('Die Notenliste nimmt die Fächer des Plans',
  JSON.stringify(faecher.schul)==='["Englisch","Mathematik"]',JSON.stringify(faecher.schul));
 pruef('Ohne Plan bleibt die kantonale Liste',
  faecher.rueckfall[0]===faecher.kantonal[0]&&faecher.rueckfall.length>5,
  faecher.rueckfall.length);
 pruef('Das Niveau eines Fachs ist abrufbar',faecher.niveauVon==='E',faecher.niveauVon);
 pruef('Ein Fach ohne Niveau meldet keines',faecher.niveauOhne==='',faecher.niveauOhne);
 pruef('Das Niveau steht beim Fach',faecher.beschriftet==='Englisch (E)',faecher.beschriftet);
 pruef('Ohne Niveau steht nur das Fach',faecher.ohneNiveau==='Mathematik',faecher.ohneNiveau);

 /* ---------- Der Schnitt wird nie über zwei Niveaus gerechnet ----------
    Der Lehrplan rechnet eine Note aus einem Niveau nicht in ein anderes
    um; das Zeugnis weist das Niveau neben dem Fach aus. Die App haelt
    sich daran: zwei Niveaus sind zwei Gruppen. */
 const schnitt=await pg.evaluate(()=>{
  const liste=[{fach:'Englisch',niveau:'E',note:4,gewicht:1},
   {fach:'Englisch',niveau:'E',note:5,gewicht:1},
   {fach:'Englisch',niveau:'G',note:6,gewicht:1},
   {fach:'Mathematik',note:5,gewicht:1}];
  const g=notenNachFach(liste);
  return {gruppen:g.map(x=>x.fach+'='+x.schnitt),anzahl:g.length};});
 pruef('Zwei Niveaus ergeben zwei Gruppen',schnitt.anzahl===3,schnitt.anzahl);
 pruef('Jede Gruppe rechnet ihren eigenen Schnitt',
  schnitt.gruppen.includes('Englisch (E)=4.5')&&schnitt.gruppen.includes('Englisch (G)=6')
  &&schnitt.gruppen.includes('Mathematik=5'),schnitt.gruppen.join(' · '));
 pruef('Keine Gruppe mischt die Niveaus',
  !schnitt.gruppen.some(x=>/^Englisch=/.test(x)),schnitt.gruppen.join(' · '));

 /* ---------- Prüfungen ---------- */
 const pr=await pg.evaluate(()=>{
  const heute=new Date().toISOString().slice(0,10);
  const inDrei=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
  const gestern=new Date(Date.now()-86400000).toISOString().slice(0,10);
  const p={id:'c',pruefungen:[
   {id:'1',d:inDrei,fach:'Englisch',niveau:'E',stoff:'Unit 3'},
   {id:'2',d:gestern,fach:'Mathematik',stoff:'Brüche'},
   {id:'3',d:heute,fach:'Deutsch',stoff:'Verben'}]};
  return {sortiert:pruefListe(p).map(x=>x.fach),
   offen:pruefOffen(p).map(x=>x.fach),
   tageHeute:pruefTageBis({d:heute}),
   tageDrei:pruefTageBis({d:inDrei}),
   tageKaputt:pruefTageBis({d:'kein Datum'}),
   leer:pruefOffen({id:'d'}).length};});
 pruef('Die Prüfungen stehen nach Datum',
  JSON.stringify(pr.sortiert)==='["Mathematik","Deutsch","Englisch"]',JSON.stringify(pr.sortiert));
 pruef('Vorbei ist nicht offen',
  JSON.stringify(pr.offen)==='["Deutsch","Englisch"]',JSON.stringify(pr.offen));
 pruef('Heute sind es null Tage',pr.tageHeute===0,pr.tageHeute);
 pruef('In drei Tagen sind es drei',pr.tageDrei===3,pr.tageDrei);
 pruef('Ein unlesbares Datum gibt keine Zahl',pr.tageKaputt===null);
 pruef('Ohne Prüfungen bleibt die Liste leer',pr.leer===0);

 /* ---------- Der Schalter ---------- */
 const schalter=await pg.evaluate(()=>({
  aus:schuleAn({id:'x'}),
  an:schuleAn({id:'y',schule:true}),
  abgeschaltet:schuleAn({id:'z',schule:false}),
  /* Ein Profil, das schon Noten traegt, behaelt sie ohne den Schalter. */
  bestand:schuleAn({id:'w',noten:[{fach:'Deutsch',note:5}]}),
  bestandAbgeschaltet:schuleAn({id:'v',schule:false,noten:[{fach:'Deutsch',note:5}]})}));
 pruef('Ein neues Profil hat Noten und Prüfungen aus',schalter.aus===false);
 pruef('Der Schalter gibt sie frei',schalter.an===true);
 pruef('Abgeschaltet bleibt abgeschaltet',schalter.abgeschaltet===false);
 pruef('Ein Profil mit Noten behält sie ohne Schalter',schalter.bestand===true);
 pruef('Ausdrücklich abgeschaltet gilt auch dort',schalter.bestandAbgeschaltet===false);

 /* ---------- Der Auftrag an die Erkennung ---------- */
 const auftrag=await pg.evaluate(()=>({
  da:typeof OCR_STUNDENPLAN==='string'&&OCR_STUNDENPLAN.length>200,
  verbietetErfinden:/do not invent/i.test(OCR_STUNDENPLAN),
  nenntNiveau:/G, M or E/.test(OCR_STUNDENPLAN),
  nenntForm:/"tage"/.test(OCR_STUNDENPLAN)}));
 pruef('Der Auftrag an die Erkennung steht in der App',auftrag.da===true);
 pruef('Er verbietet das Erfinden',auftrag.verbietetErfinden===true);
 pruef('Er nennt die drei Niveaus',auftrag.nenntNiveau===true);
 pruef('Er verlangt die feste Form',auftrag.nenntForm===true);

 /* ---------- Die Schirme zeichnen sich ---------- */
 const schirme=await pg.evaluate(async()=>{
  const fehler=[];
  const plan=planAusText('{"tage":[{"tag":1,"lektionen":[{"von":"08:00","bis":"08:45","fach":"Englisch","niveau":"E"}]}]}');
  const p={id:'mu8test',name:'Probe',avatar:'🐧',schule:true,stundenplan:plan,
   noten:[{id:'n1',d:'2026-12-01',fach:'Englisch',niveau:'E',note:5,gewicht:1}],
   pruefungen:[{id:'p1',d:'2026-12-22',fach:'Englisch',niveau:'E',stoff:'Unit 3'}]};
  for(const [name,f] of [['Stundenplan',viewStundenplan],['Prüfungen',viewPruefungen],['Noten',viewNoten]]){
   try{f(p,{back:()=>{}});}catch(e){fehler.push(name+': '+e.message);}}
  return fehler;});
 pruef('Alle drei Schirme zeichnen sich ohne Fehler',schirme.length===0,schirme.join(' | '));

 /* ---------- Schweizer Schreibung in den neuen Texten ---------- */
 const ch=await pg.evaluate(()=>{
  const schluessel=Object.keys(T.de).filter(k=>/^(plan|pruef|schule)/.test(k));
  const schlecht=[];
  for(const k of schluessel)for(const l of ['de','en','fr']){
   const v=String((T[l]||{})[k]||'');
   if(!v&&l==='de')schlecht.push(k+' fehlt auf Deutsch');
   if(!v)schlecht.push(k+' fehlt in '+l);
   if(v.includes('ß'))schlecht.push(k+' scharfes s in '+l);
   if(/[„“]/.test(v))schlecht.push(k+' deutsche Anführungszeichen in '+l);}
  return {anzahl:schluessel.length,schlecht:[...new Set(schlecht)]};});
 pruef('Alle neuen Texte stehen in drei Sprachen, in Schweizer Schreibung',
  ch.schlecht.length===0,ch.schlecht.slice(0,3).join(' | '));
 pruef('Die neuen Texte sind vollzählig',ch.anzahl>=30,ch.anzahl);

 /* ---------- Kein Satz beginnt mit einem W-Wort, ausser er fragt ---------- */
 const w=await pg.evaluate(()=>{
  const WW=['warum','wenn','was','wer','wo','wie','wann','welche','welcher','welches',
   'welchen','welchem','worum','weshalb','wem','wen','wobei','womit','wodurch','woraus','wofür'];
  const schlecht=[];
  for(const k of Object.keys(T.de).filter(x=>/^(plan|pruef|schule)/.test(x))){
   for(const satz of String(T.de[k]).split(/(?<=[.!?])\s+|\n/)){
    const s=satz.trim();if(!s)continue;
    const erstes=(s.match(/^[«»"'(\s]*([A-Za-zÄÖÜäöü]+)/)||[])[1];
    if(!erstes)continue;
    if(WW.includes(erstes.toLowerCase())&&!/\?[»")'\]\s]*$/.test(s))schlecht.push(k+': '+s.slice(0,50));}}
  return schlecht;});
 pruef('Kein Satz beginnt mit einem W-Wort, ohne zu fragen',w.length===0,w.slice(0,3).join(' | '));

 /* «alle» steht auf den Plaenen der Stadt St. Gallen fuer den
    Unterricht der ganzen Klasse und benennt kein Fach. Die Lektion
    bleibt im Wochenplan stehen, die Faecherliste laesst sie aus. */
 const ohneAlle=await pg.evaluate(async()=>{
  const R=[['08:00','08:50'],['08:50','09:40'],['10:00','10:50'],['13:40','14:30']];
  const L=(i,f)=>({von:R[i][0],bis:R[i][1],fach:f,niveau:'',zimmer:'',lehrperson:''});
  const p={id:'v1',name:'Probe',avatar:'🦊',geb:'2016-09-28',schule:true,noten:[],pruefungen:[],
   stundenplan:{erfasst:'x',tage:[{tag:1,lektionen:[
    L(0,'alle'),L(1,'Alle'),L(2,'Musik'),L(3,'alle')]}]}};
  S.profiles=[p];S.lang='de';
  viewStundenplan(p,{});
  await new Promise(r=>setTimeout(r,150));
  return {faecher:planFaecher(p).map(x=>x.fach),
   lektionen:planLektionen(p).length,
   schul:schulFaecher(p).map(x=>x.fach),
   imPlan:/alle/i.test(document.body.innerText),
   istFach:[istFach('alle'),istFach('Alle'),istFach(' ALLE '),istFach('Musik'),istFach('')]};});
 pruef('«alle» steht nicht in der Faecherliste',
  ohneAlle.faecher.join(',')==='Musik',ohneAlle.faecher.join(','));
 pruef('Gross- und Kleinschreibung aendern nichts',
  ohneAlle.istFach.join(',')==='false,false,false,true,false',ohneAlle.istFach.join(','));
 pruef('Die Lektionen bleiben im Plan',ohneAlle.lektionen===4,ohneAlle.lektionen);
 pruef('Der Wochenplan zeigt sie weiterhin',ohneAlle.imPlan===true);
 pruef('Die Notenliste erbt die Ausnahme',
  ohneAlle.schul.join(',')==='Musik',ohneAlle.schul.join(','));

 for(const [s,n,x] of aus)console.log(s,n,x);
 if(perr.length)console.log('SEITENFEHLER:',perr.slice(0,3).join(' | '));
 const f=aus.filter(x=>x[0]==='FAIL').length;
 console.log(f||perr.length?'>>> NICHT BESTANDEN':'>>> alles bestanden');
 await b.close();srv.close();
 process.exit(f||perr.length?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
