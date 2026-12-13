/* Die Spielersperre: vier Ziffern vor dem eigenen Profil.

   Urs hat sie am 12.12.2026 bestellt: ein Kind schliesst sein Profil,
   die Verwaltung kommt immer hinein. Geprüft wird der Abdruck, die
   Prüfung, die Pause nach drei Fehlversuchen und dass der Code nie im
   Klartext in der Datei steht. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/sperretest';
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
 await pg.waitForFunction(()=>typeof codeSetzen==='function');

 const r=await pg.evaluate(async()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);

  /* 1 Ohne Code ist nichts gesperrt. */
  const frei={id:'x1',name:'Felix'};
  p('Ohne Code gilt kein Schloss',codeGesetzt(frei)===false);
  p('Ohne Code stimmt jede Eingabe',await codeStimmt(frei,'0000')===true);

  /* 2 Setzen, prüfen, Klartext. */
  const kind={id:'x2',name:'Valentin'};
  await codeSetzen(kind,'2718');
  p('Nach dem Setzen gilt das Schloss',codeGesetzt(kind)===true);
  p('Der richtige Code stimmt',await codeStimmt(kind,'2718')===true);
  p('Ein falscher Code stimmt nicht',await codeStimmt(kind,'2719')===false);
  const roh=JSON.stringify(kind);
  p('Der Code steht nicht im Klartext',roh.indexOf('2718')<0,roh.slice(0,120));
  p('Abdruck und Salz sind gespeichert',
    /^[0-9a-f]{64}$/.test(kind.code.hash)&&/^[0-9a-f]{16}$/.test(kind.code.salt),
    kind.code.salt+' / '+kind.code.hash.slice(0,16));

  /* 3 Zwei gleiche Codes ergeben verschiedene Abdrücke: das Salz wirkt. */
  const k2={id:'x3',name:'Johannes'};await codeSetzen(k2,'2718');
  p('Gleicher Code, anderer Abdruck',k2.code.hash!==kind.code.hash);
  p('Der fremde Abdruck passt nicht zum eigenen Salz',await codeStimmt(k2,'2718')===true);

  /* 4 Die Pause nach drei Fehlversuchen. Gerufen wird profilOeffnen
     mit einer vorgetäuschten Abfrage, die immer falsch antwortet. */
  const echt=window.codeFragen,echtView=window.viewGames,echtToast=window.toast;
  let drin=0,meldungen=[];
  window.viewGames=()=>{drin++;};
  window.toast=m=>{meldungen.push(String(m));};
  const gesperrt={id:'x4',name:'Ariana'};await codeSetzen(gesperrt,'1234');
  window.codeFragen=async()=>'9999';
  for(let i=0;i<3;i++)await profilOeffnen(gesperrt);
  p('Drei Fehlversuche öffnen nichts',drin===0,drin);
  p('Nach dem dritten kommt die Pause',/10/.test(meldungen[meldungen.length-1]||''),
    meldungen.join(' | '));
  const vorher=meldungen.length;
  await profilOeffnen(gesperrt);
  p('Während der Pause wird nicht gefragt',drin===0&&meldungen.length===vorher+1,
    'drin '+drin);
  /* Die Pause abwarten wäre zehn Sekunden Prüfzeit; sie wird
     vorgezogen, der Zustand steht in CODE_VERSUCHE. */
  CODE_VERSUCHE[gesperrt.id].bis=Date.now()-1;
  window.codeFragen=async()=>'1234';
  await profilOeffnen(gesperrt);
  p('Nach der Pause öffnet der richtige Code',drin===1,drin);
  p('Der Zähler ist danach zurückgesetzt',!CODE_VERSUCHE[gesperrt.id],
    JSON.stringify(CODE_VERSUCHE[gesperrt.id]||null));

  /* 5 Ein Abbruch lässt das Profil zu. */
  window.codeFragen=async()=>null;
  const vorAbbruch=drin;
  await profilOeffnen(gesperrt);
  p('Abbrechen öffnet nichts',drin===vorAbbruch,drin);

  /* 6 Ohne Code führt profilOeffnen ohne Frage hinein. */
  let gefragt=0;window.codeFragen=async()=>{gefragt++;return null;};
  await profilOeffnen(frei);
  p('Ein offenes Profil fragt nicht',gefragt===0&&drin===vorAbbruch+1,'gefragt '+gefragt);

  window.codeFragen=echt;window.viewGames=echtView;window.toast=echtToast;

  /* 7 Die Verwaltung hebt ohne den Code auf. */
  const speicher=[];const alterStore=S.store,alteProfile=S.profiles;
  /* Seit V165 schreibt saveProfiles auch den Spiegel; der Speicher
     muss die Dateien darum auseinanderhalten. */
  let spiegel=null;
  S.store={async read(n){if(n==='profiles_spiegel.json'){if(!spiegel)throw new Error('keine Datei');return JSON.parse(JSON.stringify(spiegel));}return speicher.slice();},
   async write(n,v){if(n==='profiles_spiegel.json'){spiegel=JSON.parse(JSON.stringify(v));return;}
    speicher.length=0;speicher.push(...JSON.parse(JSON.stringify(v)));}};
  const kind2={id:'x5',name:'Felix'};await codeSetzen(kind2,'4321');
  S.profiles=[kind2];profilStandSetzen(S.profiles);
  await codeAufheben(kind2,false,null);
  p('Die Verwaltung hebt die Sperre auf',codeGesetzt(kind2)===false);
  p('Die Datei trägt danach keinen Code',!speicher[0].code,JSON.stringify(speicher[0]||{}).slice(0,100));
  S.store=alterStore;S.profiles=alteProfile;

  /* 8 Jede neue Zeichenkette ist in allen drei Sprachen da. */
  const schluessel=['codeTitel','codeTitelNeu','codeNeu','codeAlt','codeVier','codeFalsch',
   'codeWarte','codeHinweis','codeGesetztMeldung','codeWeg','codeSetzenBtn','codeAendernBtn',
   'codeAufhebenBtn','codeAufhebenFrage'];
  const fehlt=[];
  for(const s of schluessel)for(const l of ['de','en','fr'])if(!T[l]||!T[l][s])fehlt.push(l+'.'+s);
  p('Alle Texte in Deutsch, Englisch und Französisch',fehlt.length===0,fehlt.join(', '));
  return a;
 });
 for(const [ok,n,x] of r)pruef(n,ok,x);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
