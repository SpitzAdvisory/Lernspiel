/* Deutsch: Verben, Pruefungsvorbereitung.

   Geprueft wird, dass die sechs Themen der Uebungsreihe im Spiel
   stehen, dass das Spiel unter Deutsch und unter der Pruefungs-
   vorbereitung einsortiert ist, dass es kein Duell anbietet, und dass
   jede erzeugte Aufgabe vollstaendig ist: Satz, Frage, Antworten ohne
   Dublette, die richtige Antwort darunter und zwei Hinweisstufen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest.
   Wer dort waehrend des Laufs hineinschreibt, kann einer anderen
   Pruefdatei eine halb geschriebene Seite unterschieben. */
const D='/tmp/claude-0/dprtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'application/octet-stream'});
 s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 pruef('Das Spiel steht in beiden Listen',
  (roh.match(/DE_GAME,DPR_GAME,/g)||[]).length===2,
  (roh.match(/DE_GAME,DPR_GAME,/g)||[]).length);
 pruef('mtopic kennt die Themen',/DPR\.find\(x=>x\.id===id\)/.test(roh));
 pruef('Der Titel steht in drei Sprachen',
  ['de','en','fr'].every(l=>roh.indexOf('T.'+l+'.dpr_title=')>=0));

 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1000,height:1000}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof mtopic==='function');

 const r=await pg.evaluate(()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  p('Sechs Themen',DPR.length===6,DPR.length);
  p('Jedes Thema ist über mtopic erreichbar',DPR.every(t=>!!mtopic(t.id)));
  p('Jedes Thema trägt Namen und Theorie in drei Sprachen',
    DPR.every(t=>t.n.length===3&&t.c.length===3&&t.n.every(x=>x)&&t.c.every(x=>x)));
  p('Das Spiel liegt im Bereich Deutsch',bereichVon(DPR_GAME)==='de',bereichVon(DPR_GAME));
  p('Das Spiel liegt in der Prüfungsvorbereitung',artVon(DPR_GAME)==='pruefung',artVon(DPR_GAME));
  p('Die Prüfungsvorbereitung kennt kein Duell',nurEinzeln(DPR_GAME)===true);
  p('Das Spiel nennt alle sechs Themen',DPR_GAME.gen.topics.length===6);

  const maengel=[];let n=0,mitEingabe=0;
  for(const t of DPR){
   for(let lv=1;lv<=3;lv++){
    for(let i=0;i<30;i++){
     let it;try{it=t.g(lv,{});}catch(e){maengel.push(t.id+' lv'+lv+': '+e.message);break;}
     n++;
     if(!it.satz)maengel.push(t.id+' ohne Satz');
     if(!it.prompt)maengel.push(t.id+' ohne Frage');
     if(!it.steps||it.steps.length<2)maengel.push(t.id+' mit weniger als zwei Stufen');
     if(!it.explanation)maengel.push(t.id+' ohne Lösungstext');
     if(it.type==='single'){
      if(!it.options||it.options.length<2)maengel.push(t.id+' mit weniger als zwei Antworten');
      else if(new Set(it.options).size!==it.options.length)maengel.push(t.id+' mit doppelter Antwort');
      if(!it.correct||!it.correct.length)maengel.push(t.id+' ohne Lösung');
      else if(!it.options[it.correct[0]])maengel.push(t.id+': Lösung zeigt ins Leere');
     }else if(it.type==='input'){
      mitEingabe++;
      if(!it.answer)maengel.push(t.id+' ohne Antwort');
     }else maengel.push(t.id+' mit unbekanntem Typ '+it.type);
    }}}
  p('Alle Aufgaben sind vollständig',maengel.length===0,maengel.slice(0,3).join(' | '));
  p('Genug Aufgaben geprüft',n>=500,n);
  p('Das Perfekt wird auch getippt',mitEingabe>0,mitEingabe);

  /* Der Ersatzinfinitiv: mit Infinitiv daneben kein Partizip, ohne
     Infinitiv schon. Beides muss im Datensatz vorkommen. */
  const er=DPRER.map(x=>x[1]);
  p('Der Ersatzinfinitiv steht in den Lösungen',
    er.some(s=>/ kommen können\.$/.test(s))&&er.some(s=>/ liegen lassen\.$/.test(s)));
  p('Das Modalverb als Vollverb steht daneben',
    er.some(s=>/ gewollt\.$/.test(s))&&er.some(s=>/ gemocht\.$/.test(s)));
  p('Hilfsverb und Vollverb sind beide vertreten',
    DPRART.some(x=>x[2]==='Hilfsverb')&&DPRART.some(x=>x[2]==='Vollverb')&&DPRART.some(x=>x[2]==='Modalverb'));
  p('Alle vier Formen kommen vor',
    ['Personalform','Infinitiv','Partizip 1','Partizip 2'].every(f=>DPRFORM.some(x=>x[2]===f)));
  p('Die Zeitformen reichen bis Futur II und ins Passiv',
    DPRZEIT.some(x=>x[1]==='Futur II')&&DPRZEIT.some(x=>/Passiv/.test(x[1])));
  p('Keine falsche Antwort ist zugleich die richtige',
    DPRUM.every(x=>x[2].indexOf(x[1])<0)&&DPRZEIT.every(x=>x[2].indexOf(x[1])<0));

  /* Schweizer Schreibung und die Satzanfangsregel gelten auch hier. */
  const texte=[].concat(DPRUM.map(x=>x[0]),DPRER.map(x=>x[0]),DPRER.map(x=>x[1]),
   DPRART.map(x=>x[0]),DPRFORM.map(x=>x[0]),DPRTEIL.map(x=>x[0]),DPRZEIT.map(x=>x[0]),
   DPR.map(x=>x.c[0]));
  p('Kein scharfes s',texte.every(s=>s.indexOf('ß')<0),texte.filter(s=>s.indexOf('ß')>=0)[0]);
  p('Keine deutschen Anführungszeichen',texte.every(s=>!/[„“]/.test(s)));
  const W=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Weshalb|Wobei|Womit|Wodurch|Woraus|Wofür)\b/;
  const schlecht=texte.filter(s=>W.test(s.trim())&&!/\?$/.test(s.trim()));
  p('Kein Satz beginnt mit einem W-Wort',schlecht.length===0,schlecht[0]);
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
