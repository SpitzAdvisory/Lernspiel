/* LMVZ Connected 3 und 4 — Medien und Informatik der Sekundarstufe I.

   Zwei Dinge haelt diese Pruefung fest.

   Erstens die Fragebaenke selbst: jedes Kapitel liefert Aufgaben, jede
   Einfachwahl hat genau eine richtige Antwort und keine doppelte Option,
   jede Mehrfachwahl hat mindestens eine richtige und nicht nur richtige,
   und ueber genug Durchgaenge kommt jede Frage einer Bank auch vor.

   Zweitens die Sprache. Urs' Regel: ein Satz beginnt nie mit einem
   W-Wort, es sei denn, er ist wirklich eine Frage und endet mit einem
   Fragezeichen. Beim Bauen am 29.11.2026 verstiessen 42 deutsche und 32
   englische Saetze dagegen, fast alle in Antwortoptionen. Von Hand faellt
   das in 792 Feldern nicht auf, darum prueft es die Maschine. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,120)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={c3:CONN3.length,c4:CONN4.length,fragen:0,fehler:[],wwort:[],typen:{},felder:0,klein:[]};
  const alle=[...CONN3,...CONN4];

  for(const id of alle){
   const tp=ITT.find(x=>x.id===id);
   if(!tp){o.fehler.push(id+': Thema fehlt');continue;}
   o.fragen+=tp.qs.length;
   /* Seit dem 1.12.2026 steht je Unterkapitel eine eigene Bank (c3-1a,
      c4-4l). Eine solche Bank deckt einen einzigen Lerninhalt ab; vier
      Fragen sind dort die Untergrenze. Die Kapitelbaenke und die
      Glossarbaenke bleiben bei sechs. */
   const unter=/^c[34]-(\d[a-z](-[a-z]+)?|w\d)$/.test(id);
   if(tp.qs.length<(unter?4:6))o.klein.push(id+': '+tp.qs.length);
   const gesehen=new Set();
   for(let i=0;i<tp.qs.length*3;i++){
    let it;try{it=tp.g(1);}catch(e){o.fehler.push(id+': '+e.message);break;}
    if(!it||!it.prompt){o.fehler.push(id+': leere Aufgabe');break;}
    o.typen[it.type]=(o.typen[it.type]||0)+1;
    gesehen.add(it.prompt);
    if(it.type==='single'){
     if(new Set(it.options).size!==it.options.length)
      o.fehler.push(id+': doppelte Option bei «'+it.prompt.slice(0,40)+'»');
     if(!it.correct||it.correct.length!==1)o.fehler.push(id+': nicht genau eine richtige Antwort');}
    if(it.type==='multi'){
     if(!it.correct||!it.correct.length)o.fehler.push(id+': keine richtige Antwort');
     else if(it.correct.length===it.options.length)o.fehler.push(id+': alle Optionen richtig');}
    if(it.type==='order'&&(!it.order||it.order.length<3))o.fehler.push(id+': zu kurze Reihenfolge');}
   if(gesehen.size<tp.qs.length)
    o.fehler.push(id+': nur '+gesehen.size+' von '+tp.qs.length+' Fragen kamen vor');}

  /* ---- Satzanfang und Vollstaendigkeit in allen drei Sprachen ---- */
  const WD=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Weshalb|Wobei|Womit|Wodurch|Woraus|Wofür)\b/;
  const WE=/^(Why|When|What|Who|Where|How|Which|Whom|Whose)\b/;
  for(const L of ['de','en','fr']){
   S.lang=L;
   for(const id of alle){
    const tp=ITT.find(x=>x.id===id); if(!tp)continue;
    const felder=[nm3(tp.n),nm3(tp.c)];
    for(const q of tp.qs){
     const it=itItem(q);
     felder.push(it.prompt);
     for(const x of (it.options||[]))felder.push(String(x));
     for(const x of (it.order||[]))felder.push(String(x));
     if(it.explanation)felder.push(it.explanation);}
    for(const f of felder){
     o.felder++;
     if(!f||!String(f).trim()){o.fehler.push(id+' '+L+': leeres Feld');continue;}
     if(String(f).indexOf('|')>=0)o.fehler.push(id+' '+L+': Trennzeichen im Text');
     if(L==='fr')continue;
     const m=L==='de'?WD:WE;
     for(const satz of String(f).split(/(?<=[.!?])\s+/)){
      const t2=satz.trim();
      if(m.test(t2)&&!t2.endsWith('?'))o.wwort.push(id+' '+L+': '+t2.slice(0,60));}}}}
  S.lang='de';
  return o;});

 pruef('Die Seite lädt ohne Fehler',seitenfehler.length===0,seitenfehler[0]||'');
 pruef('Connected 3 trägt seine Kapitel und das Glossar',r.c3>=6,r.c3);
 pruef('Connected 4 trägt seine Kapitel und das Glossar',r.c4>=6,r.c4);
 pruef('Die Bänke tragen genug Fragen',r.fragen>=100,r.fragen);
 pruef('Keine Bank ist zu klein',r.klein.length===0,r.klein.join(', '));
 pruef('Drei Aufgabenarten kommen vor',Object.keys(r.typen).length>=3,JSON.stringify(r.typen));
 pruef('Jede Frage ist gültig gebaut',r.fehler.length===0,[...new Set(r.fehler)].slice(0,3).join(' | '));
 pruef('Alle drei Sprachen sind gefüllt',r.felder>0,r.felder+' Felder');
 pruef('Kein Satz beginnt mit einem W-Wort ohne Frage',
  r.wwort.length===0,[...new Set(r.wwort)].slice(0,3).join(' | '));

 await b.close();srv.close();
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
 const schlecht=aus.filter(x=>x[0]==='FAIL').length;
 console.log(schlecht?'NICHT BESTANDEN: '+schlecht:'bestanden: '+aus.length+' Pruefungen');
 process.exit(schlecht?1:0);
})();
