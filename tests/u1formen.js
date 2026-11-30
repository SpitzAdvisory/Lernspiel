/* dis donc! 7, Unité 1: die vier Aufgabenformen der Plattform.

   Die Erfassung der Plattform fuehrt fuenf Aufgabenformen; vier davon
   kennt die App als Fragetyp (order, input, single, multi). Diese Datei
   prueft die vier neuen Themen gegen ihre eigene Rechnung: die
   Verbformen werden nachgerechnet statt abgelesen, die Auswahlsaetze
   muessen eindeutig sein, und die Aussagen muessen zum Text passen.

   Dazu die Form: eigene Saetze, keine fremden - kein Satz des Verlags
   darf hier stehen. Geprueft wird das ueber die Typografie und darueber,
   dass die Texte im Repository liegen und nicht in der App. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/u1test';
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
  const o={fehlt:[],typen:{},fehler:[],elision:[],eindeutig:[],aussagen:[],
           formen:[],folge:[],sprache:[],schrift:[],stufen:{}};
  const IDS=['dd7-folge','dd7-lueck','dd7-wahl','dd7-aussage'];

  /* ---- angemeldet? ---- */
  for(const id of IDS){
   if(!DD7.includes(id))o.fehlt.push('DD7 ohne '+id);
   if(!FRG.some(t=>t.id===id))o.fehlt.push('FRG ohne '+id);}

  /* ---- Elision bei «je» ---- */
  if(dd7Subj(0,'ai','je')!=='j’ai')o.elision.push('je+ai: '+dd7Subj(0,'ai','je'));
  if(dd7Subj(0,'oublie','je')!=='j’oublie')o.elision.push('je+oublie: '+dd7Subj(0,'oublie','je'));
  if(dd7Subj(0,'me lève','je')!=='je me lève')o.elision.push('je+me lève: '+dd7Subj(0,'me lève','je'));
  if(dd7Subj(3,'avons','nous')!=='nous avons')o.elision.push('nous+avons: '+dd7Subj(3,'avons','nous'));

  /* ---- die Auswahlsaetze muessen eindeutig sein ---- */
  for(const w of DD7WAHL){
   if(w[2].includes(w[1]))o.eindeutig.push('richtig auch falsch: '+w[1]);
   if(new Set(w[2]).size!==w[2].length)o.eindeutig.push('doppelter Ablenker: '+w[0]);
   if(w[2].length!==3)o.eindeutig.push('nicht drei Ablenker: '+w[0]);
   if(!w[0].includes('______'))o.eindeutig.push('ohne Lücke: '+w[0]);}
  if(new Set(DD7WAHL.map(w=>w[0])).size!==DD7WAHL.length)o.eindeutig.push('doppelter Satz');

  /* ---- je Text genau zwei richtige Aussagen, in drei Sprachen ---- */
  for(const t of DD7TEXT){
   const ok=t[1].filter(a=>a[3]===1).length;
   if(ok!==2)o.aussagen.push(t[0].slice(0,30)+': '+ok+' richtige');
   if(t[1].length!==4)o.aussagen.push(t[0].slice(0,30)+': '+t[1].length+' Aussagen');
   for(const a of t[1]){
    for(let k=0;k<3;k++)if(!a[k]||!String(a[k]).trim())
     o.aussagen.push('leere Sprache '+k+': '+a[0]);
    if(a[3]!==0&&a[3]!==1)o.aussagen.push('Markierung ist nicht 0 oder 1: '+a[0]);}
   if(new Set(t[1].map(a=>a[0])).size!==4)o.aussagen.push('doppelte Aussage: '+t[0].slice(0,30));}

  /* ---- Geschichten: Saetze verschieden, Laenge 3 bzw. 4 ---- */
  for(const g of DD7FOLGE){
   if(g.length!==3)o.folge.push('nicht drei Teile: '+g[0]);
   if(new Set(g).size!==g.length)o.folge.push('doppelter Satz: '+g[0]);}
  for(const g of DD7FOLGE4){
   if(g.length!==4)o.folge.push('nicht vier Teile: '+g[0]);
   if(new Set(g).size!==g.length)o.folge.push('doppelter Satz: '+g[0]);}

  /* ---- Typografie: nur der typografische Apostroph, kein scharfes s ---- */
  const texte=[].concat(
   DD7FOLGE.flat(),DD7FOLGE4.flat(),DD7WAHL.map(w=>[w[0],w[1],...w[2]]).flat(),
   DD7TEXT.map(t=>[t[0],...t[1].map(a=>a.slice(0,3)).flat()]).flat(),
   DD7ERS.map(e=>e[1]).concat(DD7AVS.map(a=>a[0])));
  for(const s of texte){
   if(/'/.test(s))o.schrift.push('gerader Apostroph: '+s);
   if(/ß/.test(s))o.schrift.push('scharfes s: '+s);
   if(/[„“]/.test(s))o.schrift.push('deutsche Anführungszeichen: '+s);}

  /* ---- 600 Ziehungen je Thema und Stufe ---- */
  const soll={'dd7-folge':'order','dd7-lueck':'input','dd7-wahl':'single','dd7-aussage':'multi'};
  const erE=['e','es','e','ons','ez','ent'], av=['ai','as','a','avons','avez','ont'];
  for(const id of IDS){
   const tp=FRG.find(t=>t.id===id);if(!tp)continue;
   for(const lv of [1,2,3]){
    const laengen=new Set();
    for(let k=0;k<200;k++){
     let it=null;
     try{it=tp.g(lv,{});}catch(e){o.fehler.push(id+' lv'+lv+': '+e.message);break;}
     if(!it){o.fehler.push(id+' lv'+lv+': kein Item');break;}
     o.typen[it.type]=(o.typen[it.type]||0)+1;
     if(it.type!==soll[id])o.fehler.push(id+': Typ '+it.type+' statt '+soll[id]);
     if(!it.prompt||!it.prompt.trim())o.fehler.push(id+': leere Frage');
     if(!it.explanation)o.fehler.push(id+': ohne Erklärung');

     if(it.type==='order'){
      laengen.add(it.order.length);
      const g=DD7FOLGE.concat(DD7FOLGE4).find(x=>x.join('|')===it.order.join('|'));
      if(!g)o.folge.push(id+' lv'+lv+': Reihenfolge nicht aus den Geschichten');}

     if(it.type==='input'){
      /* Die Antwort wird nachgerechnet, nicht abgelesen. */
      const m=it.prompt.match(/\n(.+?) ______(.*)$/);
      if(!m){o.formen.push('Satz ohne Lücke: '+it.prompt.replace(/\n/g,' / '));continue;}
      const sj=m[1], i=DD7SUBJ.findIndex(s=>s[0]===sj);
      if(i<0){o.formen.push('unbekanntes Subjekt: '+sj);continue;}
      const schwanz=m[2];
      let erwartet=null;
      if(/tous les matins\.$/.test(schwanz)){
       /* rueckbezueglich: das Fuerwort gehoert zur Antwort */
       const v=DD7V.find(v=>dd7Form(v[0],i)===it.answer);
       if(!v)o.formen.push('keine rückbezügliche Form: '+it.answer+' ('+sj+')');
       else{erwartet=dd7Form(v[0],i);
        if(!new RegExp('^('+DD7RP[i]+'|'+DD7RP[i][0]+'’)').test(it.answer))
         o.formen.push('Fürwort fehlt: '+it.answer+' ('+sj+')');}
      }else if(DD7AVS.some(a=>a[0]===schwanz)){
       erwartet=av[i];
      }else{
       const e=DD7ERS.find(e=>e[1]===schwanz);
       if(!e)o.formen.push('unbekannter Satzschwanz: '+schwanz);
       else erwartet=e[0].slice(0,-2)+erE[i];}
      if(erwartet!==null&&it.answer!==erwartet)
       o.formen.push('Form '+it.answer+' statt '+erwartet+' ('+sj+')');
      if(!Array.isArray(it.accept)||!it.accept.length)
       o.formen.push('ohne accept: '+it.answer);
      if(it.fr!==true)o.formen.push('nicht als französisch gekennzeichnet');}

     if(it.type==='single'){
      if(!Array.isArray(it.correct)||it.correct.length!==1||it.correct[0]!==0)
       o.fehler.push(id+': richtige Antwort nicht an Stelle 0');
      if(it.options.length!==4)o.fehler.push(id+': '+it.options.length+' Antworten');
      if(new Set(it.options).size!==it.options.length)o.fehler.push(id+': doppelte Antwort');
      const w=DD7WAHL.find(x=>x[1]===it.options[0]);
      if(!w)o.fehler.push(id+': Antwort nicht aus den Sätzen: '+it.options[0]);}

     if(it.type==='multi'){
      if(it.options.length!==4)o.aussagen.push('nicht vier Antworten: '+it.options.length);
      if(it.correct.length!==2)o.aussagen.push('nicht zwei richtige: '+it.correct.length);
      if(new Set(it.options).size!==4)o.aussagen.push('doppelte Antwort');
      /* Jede markierte Antwort muss im Quelltext als richtig stehen. */
      const t=DD7TEXT.find(t=>it.prompt.includes(t[0]));
      if(!t)o.aussagen.push('Text nicht aus den Quellen');
      else for(const i of it.correct){
       const a=t[1].find(a=>a.slice(0,3).includes(it.options[i]));
       if(!a)o.aussagen.push('Antwort nicht im Text: '+it.options[i]);
       else if(a[3]!==1)o.aussagen.push('falsche Aussage als richtig: '+it.options[i]);}
      for(let i=0;i<4;i++)if(!it.correct.includes(i)){
       const a=t&&t[1].find(a=>a.slice(0,3).includes(it.options[i]));
       if(a&&a[3]===1)o.aussagen.push('richtige Aussage nicht markiert: '+it.options[i]);}}
    }
    if(id==='dd7-folge')o.stufen['lv'+lv]=[...laengen].sort().join(',');
   }}

  /* ---- Sprache: auf Stufe 3 steht die Aussage franzoesisch ---- */
  S.lang='de';
  const tpA=FRG.find(t=>t.id==='dd7-aussage');
  for(let k=0;k<40;k++){
   const it=tpA.g(3,{});
   const t=DD7TEXT.find(t=>it.prompt.includes(t[0]));
   if(t&&!it.options.every(x=>t[1].some(a=>a[2]===x)))
    o.sprache.push('Stufe 3 nicht französisch');
   const it1=tpA.g(1,{});
   const t1=DD7TEXT.find(t=>it1.prompt.includes(t[0]));
   if(t1&&!it1.options.every(x=>t1[1].some(a=>a[0]===x)))
    o.sprache.push('Stufe 1 nicht deutsch');}
  /* Und die Frage selbst folgt der Oberflaeche. */
  for(const [lang,wort] of [['de','Lies den Text'],['en','Read the text'],['fr','Lis le texte']]){
   S.lang=lang;
   if(!tpA.g(1,{}).prompt.includes(wort))o.sprache.push('Frage nicht in '+lang);}
  S.lang='de';
  return o;});

 pruef('die vier Themen sind angemeldet',r.fehlt.length===0,r.fehlt.slice(0,4).join(' | '));
 pruef('Elision bei «je»',r.elision.length===0,r.elision.join(' | '));
 pruef('Auswahlsätze sind eindeutig',r.eindeutig.length===0,r.eindeutig.slice(0,4).join(' | '));
 pruef('je Text genau zwei richtige Aussagen',r.aussagen.length===0,r.aussagen.slice(0,4).join(' | '));
 pruef('Geschichten vollständig und ohne Dublette',r.folge.length===0,r.folge.slice(0,4).join(' | '));
 pruef('Typografie: Apostroph, kein scharfes s',r.schrift.length===0,r.schrift.slice(0,3).join(' | '));
 pruef('Verbformen nachgerechnet',r.formen.length===0,r.formen.slice(0,5).join(' | '));
 pruef('Sprache folgt Stufe und Oberfläche',r.sprache.length===0,r.sprache.slice(0,3).join(' | '));
 pruef('keine Ausnahme in 2400 Ziehungen',r.fehler.length===0,r.fehler.slice(0,4).join(' | '));
 pruef('alle vier Fragetypen erschienen',
  ['order','input','single','multi'].every(t=>(r.typen[t]||0)>=200),JSON.stringify(r.typen));
 pruef('Stufe 3 bringt auch vierteilige Geschichten',
  /4/.test(r.stufen.lv3||'')&&!/4/.test(r.stufen.lv1||''),JSON.stringify(r.stufen));
 pruef('keine Seitenfehler',seitenfehler.length===0,seitenfehler.slice(0,3).join(' | '));

 /* Die Texte dieser Themen sind eigene. Der Wortlaut des Verlags liegt
    im Repository; in index.html darf er nicht stehen. */
 const roh=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 pruef('kein Verlagssatz aus der Erfassung in der App',
  !/sonnerie 1|Lösungshinweis|QUELLEaSKRIPT|004lmvzch-disdonc/.test(roh));

 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  — '+x:''));
 const schlecht=aus.filter(a=>a[0]==='FAIL').length;
 console.log(schlecht?('FEHLER: '+schlecht+' von '+aus.length):('alle '+aus.length+' Pruefungen bestanden'));
 await b.close();srv.close();process.exit(schlecht?1:0);})();
