/* Französisch, Wortschatz: Wörter mit beiden Artikeln.

   Johannes bekam am 10.12.2026 «Welcher Artikel gehört zu «même»?»,
   antwortete «le» und verlor fünf Punkte. Die Einheit führt «le même»
   und «la même» nebeneinander, seine Antwort war so richtig wie die
   andere. Dasselbe trifft sieben Einträge, bei denen eine Form für
   beide Geschlechter steht. Geprüft wird hier, dass solche Wörter nach
   beiden Artikeln gefragt werden und alle übrigen wie bisher nach
   einem. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/artikeltest';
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
 await pg.waitForFunction(()=>typeof ddArticle==='function');

 /* Ohne den Klartext des Wortschatzes gibt es hier nichts zu messen;
    im offenen Repository liegt er nicht. */
 const vocPfad=path.join(__dirname,'..','vocabulaire.json');
 if(!fs.existsSync(vocPfad)){
  console.log('uebersprungen: vocabulaire.json liegt nicht vor');
  await b.close();srv.close();process.exit(0);}
 const n=await pg.evaluate(l=>ddvAnmelden(l),JSON.parse(fs.readFileSync(vocPfad,'utf8')));
 if(!n){console.log('FAIL ddvAnmelden hat nichts angemeldet');
  await b.close();srv.close();process.exit(1);}

 const r=await pg.evaluate(()=>{
  const a=[];const p=(nm,ok,x)=>a.push([ok,nm,x===undefined?'':String(x)]);
  /* Geprüft wird der deutsche Wortlaut; ohne das steht die Seite im
     Prüflauf auf Englisch. */
  S.lang='de';
  const ERWARTET=['ado','adulte','adversaire','arbitre','colocataire','même','prof','prof de maths'];
  /* Wörter ohne Artikelfrage, von Hand entschieden. */
  const OHNE=['meilleur','meilleure','même','peu de'];

  /* 1 Die Listen selbst. */
  const beide=[...ddBeide()].sort();
  p('Die acht Wörter mit beiden Artikeln sind erkannt',
    JSON.stringify(beide)===JSON.stringify(ERWARTET),JSON.stringify(beide));
  p('Die Ausnahmeliste steht wie entschieden',
    JSON.stringify([...DDOHNEARTIKEL].sort())===JSON.stringify(OHNE),
    JSON.stringify([...DDOHNEARTIKEL].sort()));

  /* 2 Jedes Wort, das der Wortschatz mit und ohne Artikel führt,
     braucht eine Entscheidung von Hand: entweder es steht in der
     Ausnahmeliste, oder es ist hier als echtes Hauptwort vermerkt.
     Wächst der Wortschatz, fällt ein neues solches Wort hier auf. */
  const HAUPTWORT=['surprise'];
  const mitArt={},ohneArt={};
  for(const eintrag of DDV)for(const d of eintrag[5]){
   const m=DDART.exec(d[0]);
   if(m&&'le la un une'.split(' ').indexOf(m[1])>=0)mitArt[d[0].slice(m[0].length).trim()]=1;
   else if(!m)ohneArt[d[0].trim()]=1;}
  const doppelt=Object.keys(mitArt).filter(w=>ohneArt[w]).sort();
  const unentschieden=doppelt.filter(w=>!DDOHNEARTIKEL.has(w)&&HAUPTWORT.indexOf(w)<0);
  p('Jedes Wort mit und ohne Artikel ist entschieden',unentschieden.length===0,
    unentschieden.join(', ')||JSON.stringify(doppelt));

  /* 2 Jeder Eintrag im ganzen Wortschatz, einzeln gefragt. Ein Thema
     mit genau einem Wort zwingt die Ziehung auf diesen Eintrag. */
  const text=o=>Array.isArray(o.correct)?o.options[o.correct[0]]:o.correct;
  let beideGefragt=0,einzelGefragt=0,schlecht=[];
  for(const eintrag of DDV)for(const d of eintrag[5]){
   const art=ddArt(d);
   if(art!=='le'&&art!=='la'&&art!=='un'&&art!=='une')continue;
   const bare=ddBare(d);
   /* Ein Wort der Ausnahmeliste bekommt keine Artikelfrage; die
      Ziehung weicht dort auf eine Übersetzungsaufgabe aus. */
   if(DDOHNEARTIKEL.has(bare)){
    const aus=ddArticle({id:eintrag[0],w:[d],fr:true,dd:true});
    const ai=aus&&aus.item?aus.item:aus;
    if(ai&&/Artikel/.test(ai.prompt||''))schlecht.push('Artikelfrage trotz Ausnahme: '+d[0]);
    continue;}
   const auf=ddArticle({id:eintrag[0],w:[d],fr:true,dd:true});
   const it=auf&&auf.item?auf.item:auf;
   if(!it||it.type!=='single'){schlecht.push('keine Auswahlaufgabe: '+d[0]);continue;}
   const richtig=text(it);
   const doppelt=new Set(it.options).size!==it.options.length;
   if(doppelt)schlecht.push('doppelte Antwort: '+d[0]+' / '+it.options.join(' | '));
   if(ddBeide().has(bare)){
    beideGefragt++;
    const soll=(art==='le'||art==='la')?'le und la':'un und une';
    if(richtig!==soll)schlecht.push('beide erwartet: '+d[0]+' → '+richtig);
    if(!/Welche Artikel/.test(it.prompt))schlecht.push('Einzahlfrage bei '+d[0]);
    if(it.options.length!==3)schlecht.push('nicht drei Antworten bei '+d[0]);
   }else{
    einzelGefragt++;
    if(richtig!==art)schlecht.push('falscher Artikel: '+d[0]+' → '+richtig);
    if(!/Welcher Artikel/.test(it.prompt))schlecht.push('Mehrzahlfrage bei '+d[0]);
   }
  }
  p('Jedes Wort mit beiden Artikeln wird auch so gefragt',beideGefragt>=16,beideGefragt);
  p('Die übrigen Wörter behalten die Frage nach einem Artikel',einzelGefragt>300,einzelGefragt);
  p('Keine Aufgabe mit falscher oder doppelter Antwort',schlecht.length===0,
    schlecht.slice(0,4).join(' ; '));

  /* 3 Die Lösung nennt beide Formen und bleibt bei der Artikelart. */
  const probe=[];
  for(const eintrag of DDV)for(const d of eintrag[5]){
   const art=ddArt(d);
   if(art!=='le'&&art!=='la'&&art!=='un'&&art!=='une')continue;
   const bare=ddBare(d);
   if(!ddBeide().has(bare)||DDOHNEARTIKEL.has(bare))continue;
   const auf=ddArticle({id:eintrag[0],w:[d],fr:true,dd:true});
   const loesung=(auf.steps&&auf.steps.length?auf.steps[auf.steps.length-1]:'')+'';
   const def=art==='le'||art==='la';
   const soll=(def?'le ':'un ')+bare+' / '+(def?'la ':'une ')+bare;
   if(loesung.indexOf(soll)!==0)probe.push(d[0]+' → '+loesung.slice(0,60));
   if(/\bune? \w/.test(soll)!==!def)probe.push('Artikelart vertauscht bei '+d[0]);}
  p('Die Lösung zeigt beide Formen',probe.length===0,probe.slice(0,3).join(' ; '));

  /* 4 Der Einzelfall, der den Fehler gemeldet hat. «même» ist kein
     Hauptwort: es bekommt gar keine Artikelfrage mehr. */
  let meme=null;
  for(const eintrag of DDV)for(const d of eintrag[5])
   if(d[0]==='le même'&&!meme)meme=ddArticle({id:eintrag[0],w:[d],fr:true,dd:true});
  const mi=meme&&(meme.item||meme);
  p('«même» bekommt keine Artikelfrage',!!(mi&&!/Artikel/.test(mi.prompt)),
    mi?mi.prompt.replace(/\n/g,' '):'nicht gefunden');

  /* 5 Ein Hauptwort mit beiden Artikeln wird weiterhin so gefragt. */
  let prof=null;
  for(const eintrag of DDV)for(const d of eintrag[5])
   if(d[0]==='la prof'&&!prof)prof=ddArticle({id:eintrag[0],w:[d],fr:true,dd:true});
  const pi=prof&&(prof.item||prof);
  p('«prof» fragt nach beiden Artikeln',!!(pi&&/Welche Artikel/.test(pi.prompt)&&text(pi)==='le und la'),
    pi?pi.prompt+' → '+text(pi):'nicht gefunden');
  p('«la» allein gilt bei «prof» nicht als einzige Lösung',
    !!(pi&&pi.options.indexOf('la')<0),pi?pi.options.join(' | '):'');
  return a;
 });
 for(const [ok,nm,x] of r)pruef(nm,ok,x);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,nm,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+nm+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
