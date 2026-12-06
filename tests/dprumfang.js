/* Deutsch, Pruefungsvorbereitung: der Umfang des Satzbestands.

   Der Bestand ist am 6. Dezember 2026 von 74 auf ueber 740 Saetze
   gewachsen. Geprueft wird hier der Bestand selbst, nicht das Spiel:
   die Zahl der Saetze je Thema, die Begriffe, die Ablenkungen, die
   Dubletten und die Schweizer Schreibung. Die Aufgaben, die daraus
   entstehen, prueft deutschpruefung.js. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/dprumfangtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1000,height:1000}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof DPRUM!=='undefined');

 const r=await pg.evaluate(()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  const UMSTAND=['Fähigkeit','Erlaubnis','Verbot','Vermutung','Möglichkeit','Absicht',
   'Behauptung','Aufforderung','Notwendigkeit','Wunsch','Lust'];
  const ARTEN=['Hilfsverb','Modalverb','Vollverb'];
  const FORMEN=['Personalform','Infinitiv','Partizip 1','Partizip 2'];
  const TEILE=['Personalform','Personalform + Partizip 2','Personalform + Infinitiv',
   'Personalform + Verbzusatz','Personalform + Partizip 2 + Infinitiv',
   'Personalform + Partizip 2 + Partizip 2 + Infinitiv'];
  const ZEITEN=['Präsens','Präteritum','Perfekt','Plusquamperfekt','Futur I','Futur II',
   'Präsens (Passiv)','Präteritum (Passiv)','Perfekt (Passiv)','Plusquamperfekt (Passiv)'];

  /* 1 Umfang. Die Untergrenzen sind der Bestand vom 6. Dezember 2026;
     wer kuerzt, faellt auf. */
  p('Umstand: mindestens 150 Sätze',DPRUM.length>=150,DPRUM.length);
  p('Ersatzinfinitiv: mindestens 109 Sätze',DPRER.length>=109,DPRER.length);
  p('Verbart: mindestens 142 Sätze',DPRART.length>=142,DPRART.length);
  p('Formen: mindestens 120 Sätze',DPRFORM.length>=120,DPRFORM.length);
  p('Verbale Teile: mindestens 100 Sätze',DPRTEIL.length>=100,DPRTEIL.length);
  p('Zeitform: mindestens 130 Sätze',DPRZEIT.length>=130,DPRZEIT.length);
  const ganz=DPRUM.length+DPRER.length+DPRART.length+DPRFORM.length+DPRTEIL.length+DPRZEIT.length;
  p('Zusammen mindestens 740 Sätze',ganz>=740,ganz);

  /* 2 Begriffe stammen aus der Liste des Themas. */
  p('Umstand: alle Begriffe bekannt',DPRUM.every(w=>UMSTAND.indexOf(w[1])>=0),
    DPRUM.filter(w=>UMSTAND.indexOf(w[1])<0).map(w=>w[1]).join(', '));
  p('Verbart: alle Begriffe bekannt',DPRART.every(w=>ARTEN.indexOf(w[2])>=0),
    DPRART.filter(w=>ARTEN.indexOf(w[2])<0).map(w=>w[2]).join(', '));
  p('Formen: alle Begriffe bekannt',DPRFORM.every(w=>FORMEN.indexOf(w[2])>=0),
    DPRFORM.filter(w=>FORMEN.indexOf(w[2])<0).map(w=>w[2]).join(', '));
  p('Verbale Teile: alle Kombinationen bekannt',DPRTEIL.every(w=>TEILE.indexOf(w[1])>=0),
    DPRTEIL.filter(w=>TEILE.indexOf(w[1])<0).map(w=>w[1]).join(', '));
  p('Zeitform: alle Begriffe bekannt',DPRZEIT.every(w=>ZEITEN.indexOf(w[1])>=0),
    DPRZEIT.filter(w=>ZEITEN.indexOf(w[1])<0).map(w=>w[1]).join(', '));

  /* 3 Ablenkungen: drei Stueck, verschieden, nie die richtige Antwort. */
  for(const [name,feld,liste] of [['Umstand',DPRUM,UMSTAND],['Zeitform',DPRZEIT,ZEITEN]]){
   const schlecht=feld.filter(w=>!Array.isArray(w[2])||w[2].length!==3
    ||new Set(w[2]).size!==3||w[2].indexOf(w[1])>=0
    ||w[2].some(x=>liste.indexOf(x)<0));
   p(name+': drei brauchbare Ablenkungen je Satz',schlecht.length===0,
     schlecht.slice(0,3).map(w=>w[0]).join(' | '));
  }

  /* 4 Keine Dubletten. Bei Verbart und Formen zaehlt Satz und Zielwort,
     derselbe Satz darf zu zwei Zielwoertern gehoeren. */
  const doppelt=(name,schluessel)=>{
   const seen={},dop=[];
   for(const k of schluessel){if(seen[k])dop.push(k);seen[k]=1;}
   p(name+': keine doppelten Einträge',dop.length===0,dop.slice(0,3).join(' | '));
  };
  doppelt('Umstand',DPRUM.map(w=>w[0]));
  doppelt('Ersatzinfinitiv',DPRER.map(w=>w[0]));
  doppelt('Verbart',DPRART.map(w=>w[0]+'|'+w[1]));
  doppelt('Formen',DPRFORM.map(w=>w[0]+'|'+w[1]));
  doppelt('Verbale Teile',DPRTEIL.map(w=>w[0]));
  doppelt('Zeitform',DPRZEIT.map(w=>w[0]));

  /* 5 Das Zielwort steht im Satz. */
  const fehlt=DPRART.concat(DPRFORM).filter(w=>w[0].indexOf(w[1])<0);
  p('Jedes Zielwort steht in seinem Satz',fehlt.length===0,
    fehlt.slice(0,3).map(w=>w[1]+' / '+w[0]).join(' | '));

  /* 6 Ersatzinfinitiv: die falsche Form ist eine andere als die richtige,
     und beide enden auf einen Punkt. */
  const er=DPRER.filter(w=>w[1]===w[2]||!/\.$/.test(w[1])||!/\.$/.test(w[2]));
  p('Ersatzinfinitiv: richtige und falsche Form verschieden',er.length===0,
    er.slice(0,3).map(w=>w[0]).join(' | '));
  const perfekt=DPRER.filter(w=>!/\b(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\b/.test(w[1]));
  p('Ersatzinfinitiv: die Lösung steht im Perfekt',perfekt.length===0,
    perfekt.slice(0,3).map(w=>w[1]).join(' | '));

  /* 7 Schweizer Schreibung im ganzen Bestand. */
  const alleSaetze=[].concat(
   DPRUM.map(w=>w[0]),DPRER.map(w=>w[0]+' '+w[1]+' '+w[2]),
   DPRART.map(w=>w[0]),DPRFORM.map(w=>w[0]),DPRTEIL.map(w=>w[0]),DPRZEIT.map(w=>w[0]));
  const scharf=alleSaetze.filter(s=>s.indexOf('ß')>=0);
  p('Kein scharfes s',scharf.length===0,scharf.slice(0,3).join(' | '));
  const anf=alleSaetze.filter(s=>/[„“]/.test(s));
  p('Keine deutschen Anführungszeichen',anf.length===0,anf.slice(0,3).join(' | '));
  const punkt=alleSaetze.filter(s=>!/[.!?]$/.test(s.trim()));
  p('Jeder Satz endet mit einem Satzzeichen',punkt.length===0,punkt.slice(0,3).join(' | '));

  /* 8 Aus jedem Satz entsteht eine brauchbare Aufgabe. Gezogen wird
     hier nicht zufaellig: jeder Satz kommt einmal an die Reihe. */
  const roh=Math.random;
  let schlechteAufgabe=null,gezaehlt=0;
  for(const thema of DPR){
   const feld={'dpr-umstand':DPRUM,'dpr-ersatz':DPRER,'dpr-verbart':DPRART,
    'dpr-formen':DPRFORM,'dpr-verbalteile':DPRTEIL,'dpr-zeit':DPRZEIT}[thema.id];
   for(let i=0;i<feld.length;i++){
    Math.random=()=>i/feld.length;
    for(const stufe of [1,3]){
     const auf=thema.g(stufe);
     gezaehlt++;
     const it=auf&&auf.item?auf.item:auf;
     /* choiceItem legt die richtige Antwort als Nummer ab, nicht als Text. */
     const zeiger=it&&it.correct!==undefined
      ?(Array.isArray(it.correct)?it.correct:[it.correct]):[];
     const gut=it&&it.satz&&(it.type==='input'
      ?!!it.answer
      :Array.isArray(it.options)&&it.options.length>=2
        &&new Set(it.options).size===it.options.length
        &&zeiger.length>0
        &&zeiger.every(z=>typeof z==='number'
          ?z>=0&&z<it.options.length
          :it.options.indexOf(z)>=0));
     if(!gut&&!schlechteAufgabe)schlechteAufgabe=thema.id+' / '+JSON.stringify(it).slice(0,160);
    }
   }
  }
  Math.random=roh;
  p('Jeder Satz ergibt eine vollständige Aufgabe',schlechteAufgabe===null,schlechteAufgabe||'');
  p('Alle Sätze beider Stufen geprüft',gezaehlt>=1480,gezaehlt);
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
