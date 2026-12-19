/* Fragen zur App, Vorschläge und Fehlermeldungen.
   Geprueft wird vor allem, was den Bildschirm nicht verlaesst: ein
   Vorschlag und eine Meldung samt Bild bleiben in der Ablage der
   Familie. Zur Frage geht nur die Frage selbst, der Schirm und das
   Alter - keine Protokolle, keine Noten, kein Name. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:900,height:1200}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof viewFragen==='function'&&typeof adminMeldungen==='function');

 /* Eine Werkbank: Ablage und Netz nachgebildet. */
 await pg.evaluate(()=>{
  S.lang='de';
  window.__abgelegt={};window.__netz=[];window.__gespeichert=0;
  window.saveProfiles=async()=>{window.__gespeichert++;};
  S.store={kind:'probe',name:'Probe',
   async read(p){return window.__abgelegt[p]||null;},
   async write(p,o){window.__abgelegt[p]=JSON.parse(JSON.stringify(o));},
   async list(dir){return Object.keys(window.__abgelegt)
    .filter(k=>k.startsWith(dir+'/')).map(k=>k.slice(dir.length+1));},
   async remove(p){delete window.__abgelegt[p];}};
  const echt=window.fetch;
  window.fetch=async(url,opts)=>{
   window.__netz.push({url:String(url),body:opts&&opts.body?String(opts.body):''});
   if(String(url).includes('/frage'))
    return new Response(JSON.stringify({text:'Die Münzen bekommst du fürs Üben. Frag deinen Vater, wenn du mehr wissen willst.'}),
     {status:200,headers:{'content-type':'application/json'}});
   return echt(url,opts);};
  window.__kind=()=>({id:'f1',name:'Probe',avatar:'🐧',geb:'2014-03-14',
   noten:[{id:'n1',d:'2026-12-01',fach:'Englisch',niveau:'E',note:5,gewicht:1}],
   vorschlaege:[]});});

 /* ---------- Der Schirm ---------- */
 const schirm=await pg.evaluate(()=>{
  const p=__kind();S.profiles=[p];
  let fehler='';
  try{viewFragen(p,{back:()=>{},schirm:'Spiele'});}catch(e){fehler=e.message;}
  const txt=document.body.textContent;
  return {fehler,
   drei:['Fragen und Melden','Dein Vorschlag','Fehler melden'].every(x=>txt.includes(x)),
   felder:document.querySelectorAll('main textarea').length,
   anleitung:txt.includes('Bildschirmfoto'),
   wohin:txt.includes('An einen Dienst geht davon nichts')};});
 pruef('Der Schirm zeichnet sich',schirm.fehler==='',schirm.fehler);
 pruef('Alle drei Bereiche stehen da',schirm.drei===true);
 pruef('Drei Eingabefelder, eines je Bereich',schirm.felder===3,schirm.felder);
 pruef('Die Anleitung erklärt das Bildschirmfoto',schirm.anleitung===true);
 pruef('Und sagt, wo Bild und Text bleiben',schirm.wohin===true);

 /* ---------- Die Frage geht an den Vermittler ---------- */
 const frage=await pg.evaluate(async()=>{
  const p=__kind();S.profiles=[p];__netz=[];
  viewFragen(p,{back:()=>{},schirm:'Spiele'});
  const feld=document.querySelector('main textarea');
  feld.value='Wofür bekomme ich Münzen?';
  [...document.querySelectorAll('main button')].find(x=>x.textContent===t('fragSenden')).click();
  await new Promise(r=>setTimeout(r,120));
  const ruf=__netz.find(x=>x.url.includes('/frage'));
  const leib=ruf?JSON.parse(ruf.body):null;
  const txt=document.body.textContent;
  return {gerufen:!!ruf,modus:leib&&leib.modus,
   frageDa:leib&&String(leib.frage||'').includes('Münzen'),
   schirmDa:leib&&leib.schirm==='Spiele',
   felder:leib?Object.keys(leib).sort():[],
   antwortDa:txt.includes('Die Münzen bekommst du fürs Üben'),
   /* Die Antwort darf nirgends haengen bleiben. */
   imProfil:JSON.stringify(p).includes('bekommst du fürs Üben'),
   inAblage:JSON.stringify(__abgelegt).includes('bekommst du fürs Üben')};});
 pruef('Die Frage geht an den Vermittler',frage.gerufen===true);
 pruef('Und zwar im Modus app',frage.modus==='app',frage.modus);
 pruef('Die Frage selbst geht mit',frage.frageDa===true);
 pruef('Der Schirm geht mit',frage.schirmDa===true);
 pruef('Sonst nichts: keine Protokolle, keine Noten, kein Name',
  JSON.stringify(frage.felder)==='["alter","frage","model","modus","schirm","spr"]',
  JSON.stringify(frage.felder));
 pruef('Die Antwort steht auf dem Schirm',frage.antwortDa===true);
 pruef('Die Antwort wird nicht ins Profil geschrieben',frage.imProfil===false);
 pruef('Und nicht in die Ablage',frage.inAblage===false);

 /* ---------- Der Vorschlag bleibt hier ---------- */
 const vorschlag=await pg.evaluate(async()=>{
  const p=__kind();S.profiles=[p];__netz=[];__gespeichert=0;
  viewFragen(p,{back:()=>{},schirm:'Spiele'});
  const felder=[...document.querySelectorAll('main textarea')];
  felder[1].value='Mehr Französisch-Spiele, bitte';
  [...document.querySelectorAll('main button')].find(x=>x.textContent===t('vorSenden')).click();
  await new Promise(r=>setTimeout(r,120));
  const v=(p.vorschlaege||[])[0];
  return {anzahl:(p.vorschlaege||[]).length,
   text:v&&v.text,schirm:v&&v.schirm,hatDatum:!!(v&&v.d),
   gespeichert:__gespeichert>=1,
   /* Nichts davon darf das Geraet verlassen. */
   imNetz:__netz.some(x=>x.body.includes('Französisch-Spiele')),
   sichtbar:document.body.textContent.includes('Mehr Französisch-Spiele')};});
 pruef('Der Vorschlag steht im Profil',vorschlag.anzahl===1,vorschlag.anzahl);
 pruef('Mit seinem Wortlaut',vorschlag.text==='Mehr Französisch-Spiele, bitte',vorschlag.text);
 pruef('Mit dem Schirm, auf dem er entstand',vorschlag.schirm==='Spiele',vorschlag.schirm);
 pruef('Und mit Datum',vorschlag.hatDatum===true);
 pruef('Das Profil wird gesichert',vorschlag.gespeichert===true);
 pruef('Der Vorschlag geht an keinen Dienst',vorschlag.imNetz===false);
 pruef('Er erscheint in der eigenen Liste',vorschlag.sichtbar===true);

 /* ---------- Die Meldung mit Bild ---------- */
 const meldung=await pg.evaluate(async()=>{
  const p=__kind();S.profiles=[p];__netz=[];__abgelegt={};
  viewFragen(p,{back:()=>{},schirm:'Spiele'});
  const felder=[...document.querySelectorAll('main textarea')];
  felder[2].value='Der Knopf reagiert nicht';
  [...document.querySelectorAll('main button')].find(x=>x.textContent===t('meldSenden')).click();
  await new Promise(r=>setTimeout(r,120));
  const namen=Object.keys(__abgelegt);
  const m=namen.length?__abgelegt[namen[0]]:null;
  return {abgelegt:namen.length,ordner:namen[0]&&namen[0].startsWith('meldungen/'),
   text:m&&m.text,fassung:m&&m.v,schirm:m&&m.schirm,
   spieler:m&&m.spieler,hatGeraet:!!(m&&m.geraet),hatDatum:!!(m&&m.d),
   ohneBild:m&&m.bild==='',
   imNetz:__netz.some(x=>x.body.includes('Der Knopf reagiert nicht'))};});
 pruef('Die Meldung wird abgelegt',meldung.abgelegt===1,meldung.abgelegt);
 pruef('Im Ordner meldungen',meldung.ordner===true,meldung.ordner);
 pruef('Mit dem Wortlaut',meldung.text==='Der Knopf reagiert nicht',meldung.text);
 pruef('Mit der Fassung',/^V\d+$/.test(String(meldung.fassung)),meldung.fassung);
 pruef('Mit dem Schirm',meldung.schirm==='Spiele',meldung.schirm);
 pruef('Mit dem Namen des Kindes',meldung.spieler==='Probe',meldung.spieler);
 pruef('Mit der Angabe zum Gerät',meldung.hatGeraet===true);
 pruef('Mit Datum und Uhrzeit',meldung.hatDatum===true);
 pruef('Ohne Bild bleibt das Feld leer',meldung.ohneBild===true);
 pruef('Die Meldung geht an keinen Dienst',meldung.imNetz===false);

 /* ---------- Ohne Text keine Meldung ---------- */
 const leer=await pg.evaluate(async()=>{
  const p=__kind();S.profiles=[p];__abgelegt={};
  viewFragen(p,{back:()=>{},schirm:'Spiele'});
  [...document.querySelectorAll('main button')].find(x=>x.textContent===t('meldSenden')).click();
  await new Promise(r=>setTimeout(r,80));
  const p2=__kind();S.profiles=[p2];
  viewFragen(p2,{back:()=>{},schirm:'Spiele'});
  [...document.querySelectorAll('main button')].find(x=>x.textContent===t('vorSenden')).click();
  await new Promise(r=>setTimeout(r,80));
  return {meldungen:Object.keys(__abgelegt).length,
   vorschlaege:(p2.vorschlaege||[]).length,
   hinweis:document.body.textContent.includes(t('vorLeer'))};});
 pruef('Ohne Text wird keine Meldung abgelegt',leer.meldungen===0,leer.meldungen);
 pruef('Und kein Vorschlag notiert',leer.vorschlaege===0,leer.vorschlaege);
 pruef('Der Hinweis sagt es',leer.hinweis===true);

 /* ---------- Das Bild wird verkleinert ---------- */
 const bild=await pg.evaluate(async()=>{
  /* Ein erfundenes Bild, groesser als die zulaessige Kante. */
  const c=document.createElement('canvas');c.width=2400;c.height=1600;
  const g=c.getContext('2d');g.fillStyle='#0A2D56';g.fillRect(0,0,2400,1600);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  const datei=new File([blob],'probe.png',{type:'image/png'});
  const b=await bildAlsJpeg(datei);
  return {breite:b.breite,hoehe:b.hoehe,jpeg:b.bild.startsWith('data:image/jpeg'),
   kante:MELD_KANTE,kleiner:b.bild.length<blob.size*2};});
 pruef('Das Bild wird auf die zulässige Kante gebracht',
  bild.breite===bild.kante&&bild.hoehe===Math.round(1600*bild.kante/2400),
  bild.breite+'x'+bild.hoehe);
 pruef('Und als Jpeg abgelegt',bild.jpeg===true);

 /* ---------- Die Sammelstelle in der Verwaltung ---------- */
 const admin=await pg.evaluate(async()=>{
  const p=__kind();
  p.vorschlaege=[{id:'v1',d:'2026-12-18T10:00:00Z',text:'Mehr Französisch',schirm:'Spiele'}];
  S.profiles=[p];
  __abgelegt={'meldungen/m1.json':{id:'m1',d:'2026-12-19T10:00:00Z',v:'V181',
   schirm:'Spiele',spieler:'Probe',text:'Der Knopf reagiert nicht',bild:''}};
  const body=document.createElement('div');
  let fehler='';
  try{adminMeldungen(body);}catch(e){fehler=e.message;}
  await new Promise(r=>setTimeout(r,120));
  return {fehler,txt:body.textContent,
   hatVorschlag:body.textContent.includes('Mehr Französisch'),
   hatMeldung:body.textContent.includes('Der Knopf reagiert nicht'),
   nenntKind:body.textContent.includes('Probe')};});
 pruef('Die Sammelstelle zeichnet sich',admin.fehler==='',admin.fehler);
 pruef('Sie zeigt die Vorschläge',admin.hatVorschlag===true);
 pruef('Sie zeigt die Meldungen',admin.hatMeldung===true);
 pruef('Und nennt das Kind dazu',admin.nenntKind===true);

 /* ---------- Schweizer Schreibung und W-Wort-Regel ---------- */
 const texte=await pg.evaluate(()=>{
  const WW=['warum','wenn','was','wer','wo','wie','wann','welche','welcher','welches',
   'welchen','welchem','worum','weshalb','wem','wen','wobei','womit','wodurch','woraus','wofür'];
  const schlecht=[];
  const schluessel=Object.keys(T.de).filter(x=>/^(frag|vor|meld)/.test(x));
  for(const k of schluessel){
   for(const l of ['de','en','fr'])if(!((T[l]||{})[k]))schlecht.push(k+' fehlt in '+l);
   const v=String(T.de[k]);
   if(v.includes('ß'))schlecht.push(k+' scharfes s');
   if(/[„“]/.test(v))schlecht.push(k+' deutsche Anführungszeichen');
   for(const satz of v.split(/(?<=[.!?])\s+|\n/)){
    const s=satz.trim();if(!s)continue;
    const erstes=(s.match(/^[«»"'(\s]*([A-Za-zÄÖÜäöü]+)/)||[])[1];
    if(!erstes)continue;
    if(WW.includes(erstes.toLowerCase())&&!/\?[»")'\]\s]*$/.test(s))schlecht.push(k+': '+s.slice(0,45));}}
  return {anzahl:schluessel.length,schlecht:[...new Set(schlecht)]};});
 pruef('Alle Texte stehen in drei Sprachen, in Schweizer Schreibung',
  texte.schlecht.length===0,texte.schlecht.slice(0,3).join(' | '));
 pruef('Die Texte sind vollzählig',texte.anzahl>=35,texte.anzahl);

 /* Ein Bildschirmfoto eines iPads ist hoch und schmal und bleibt auch
    verkleinert gross. Statt es abzulehnen, senkt die App die Guete und
    zuletzt die Kante: ein graues Bild sagt mehr als gar keines. */
 const foto=await pg.evaluate(async()=>{
  const mach=(b,h2)=>{const c=document.createElement('canvas');
   c.width=b;c.height=h2;const g=c.getContext('2d');
   /* Rauschen, damit das Bild sich nicht wegkomprimieren laesst. */
   const d=g.createImageData(b,h2);
   for(let i=0;i<d.data.length;i+=4){
    d.data[i]=(i*7)%256;d.data[i+1]=(i*13)%256;d.data[i+2]=(i*29)%256;d.data[i+3]=255;}
   g.putImageData(d,0,0);
   return new Promise(r=>c.toBlob(x=>r(new File([x],'p.png',{type:'image/png'})),'image/png'));};
  const gross=await bildAlsJpeg(await mach(1668,2388));
  const klein=await bildAlsJpeg(await mach(300,200));
  return {grossLen:gross.bild.length,grossKante:Math.max(gross.breite,gross.hoehe),
   kleinLen:klein.bild.length,kleinKante:Math.max(klein.breite,klein.hoehe),
   max:MELD_MAX};});
 pruef('Ein grosses Bildschirmfoto bleibt unter der Grenze',
  foto.grossLen<=foto.max,foto.grossLen+' / '+foto.max);
 pruef('Es bleibt ein brauchbares Bild',foto.grossKante>=800,foto.grossKante);
 pruef('Ein kleines Bild wird nicht unnoetig verkleinert',
  foto.kleinKante===300&&foto.kleinLen<foto.max,foto.kleinKante+' / '+foto.kleinLen);

 for(const [s,n,x] of aus)console.log(s,n,x);
 if(perr.length)console.log('SEITENFEHLER:',perr.slice(0,3).join(' | '));
 const f=aus.filter(x=>x[0]==='FAIL').length;
 console.log(f||perr.length?'>>> NICHT BESTANDEN':'>>> alles bestanden');
 await b.close();srv.close();
 process.exit(f||perr.length?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
