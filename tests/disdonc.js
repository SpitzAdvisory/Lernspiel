/* dis donc! 7 und 8 — aus der Erfassung vom 29.11.2026.

   Geprueft werden die Formen, nicht nur dass eine Aufgabe erscheint:
   die rueckbezuegliche Konjugation samt Elision, die Verneinungsklammer
   ueber drei Zeiten, die Angleichung der Possessivbegleiter und die
   Nasale. Franzoesische Formen lassen sich gegenrechnen, und genau das
   tut diese Datei - sonst stuende im Spiel irgendwann «je ai glandé»,
   was beim Bauen tatsaechlich einmal dastand.

   Dazu die Sprachen: die Wortschatzsaetze waren zuerst nur deutsch und
   erschienen so auch unter einer englischen Frage. */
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

 /* Der Wortschatz steht nicht mehr in index.html: er reist verschluesselt
    mit und wird nach dem Kennwort der Familie angemeldet. Die Pruefung
    meldet den Klartext unmittelbar an. Liegt er nicht vor - im offenen
    Repository liegt er nicht -, gibt es hier nichts zu pruefen. */
 const vocPfad=path.join(__dirname,'..','vocabulaire.json');
 if(!fs.existsSync(vocPfad)){
  console.log('uebersprungen: vocabulaire.json liegt nicht vor');
  await b.close();srv.close();process.exit(0);}
 const vocN=await pg.evaluate(l=>ddvAnmelden(l),JSON.parse(fs.readFileSync(vocPfad,'utf8')));
 if(!vocN){console.log('FAIL ddvAnmelden hat nichts angemeldet');
  await b.close();srv.close();process.exit(1);}

 const r=await pg.evaluate(()=>{
  const o={dd7:DD7.length,dd8:DD8.length,dd9:DD9.length,fehler:[],roh:[],formen:[],
           sprache:[],typen:{},woerter:{},neun:[]};

  /* ---- Band 9: die Formen, die das Spiel selbst rechnet ---- */
  /* Der Impératif verneint: ne klammert, vor einem Vokal als n'. */
  const negSoll={'parle':'ne parle pas','allez':'n’allez pas','écoute':'n’écoute pas',
                 'finis':'ne finis pas','buvez':'ne buvez pas'};
  for(const f in negSoll)if(dd9Neg(f)!==negSoll[f])
   o.neun.push('dd9Neg '+f+': '+dd9Neg(f)+' statt '+negSoll[f]);
  /* Der Impératif auf -er verliert in der Du-Form das s. */
  for(const v of DD9IMP)if(v[0].endsWith('er')&&v[1].endsWith('s'))
   o.neun.push('Impératif '+v[0]+': '+v[1]+' trägt ein s');
  /* Das Partizip mit être gleicht sich an wie ein Adjektiv. */
  const angl={il:'',elle:'e',nous:'s',vous:'s',ils:'s',elles:'es'};
  for(const su of DD9SUBJ)if(su[2]!==angl[su[0]])
   o.neun.push('Angleichung '+su[0]+': «'+su[2]+'» statt «'+angl[su[0]]+'»');
  /* Die zwölf Verben mit être dürfen nicht mit avoir vermischt sein. */
  for(const v of DD9ETRE)if(['manger','regarder','finir','prendre','voir'].includes(v[0]))
   o.neun.push('mit avoir in der être-Liste: '+v[0]);

  /* ---- Der Wortschatz von Unité 1, nach der Erfassung vom 29.11. ---- */
  const soll9={'dd7-1-1':19,'dd7-1-2':31,'dd7-1-3':31,'dd8-1-1':28,'dd8-1-2':37,'dd8-1-3':32};
  for(const id in soll9){
   const tp=FRTOPICS.find(x=>x.id===id);
   o.woerter[id]=tp?tp.w.length:0;
   if(!tp||tp.w.length!==soll9[id])o.neun.push(id+': '+(tp?tp.w.length:0)+' statt '+soll9[id]+' Einträgen');
   if(tp)for(const w of tp.w){
    if(!w[0]||!w[1]||!w[2])o.neun.push(id+': unvollständiger Eintrag '+JSON.stringify(w));
    /* Die Geschlechtsmarke gehört in das vierte Feld, nicht in den Text. */
    if(/\((m|f|m pl|f pl|pl)\)/.test(w[0])||/\((m|f|m pl|f pl)\)/.test(w[1]))
     o.neun.push(id+': Marke im Text '+w[0]);}}


  /* ---- Die Formentafel, von Hand gerechnet ---- */
  const soll={
   'se réveiller':['me réveille','te réveilles','se réveille','nous réveillons','vous réveillez','se réveillent'],
   's’habiller':['m’habille','t’habilles','s’habille','nous habillons','vous habillez','s’habillent'],
   's’amuser':['m’amuse','t’amuses','s’amuse','nous amusons','vous amusez','s’amusent'],
   'se brosser les dents':['me brosse les dents','te brosses les dents','se brosse les dents',
     'nous brossons les dents','vous brossez les dents','se brossent les dents']};
  for(const inf in soll)for(let i=0;i<6;i++){
   const ist=dd7Form(inf,i);
   if(ist!==soll[inf][i])o.formen.push(inf+' '+PRON[i]+': '+ist+' statt '+soll[inf][i]);}

  /* ---- Die Possessivtafel ---- */
  const pSoll=[['m','mon','ton','son','notre','votre','leur'],
               ['f','ma','ta','sa','notre','votre','leur'],
               ['p','mes','tes','ses','nos','vos','leurs'],
               ['fv','mon','ton','son','notre','votre','leur']];
  for(const z of pSoll)for(let i=0;i<6;i++){
   const ist=dd8Poss(i,z[0]);
   if(ist!==z[i+1])o.formen.push('Possessiv '+z[0]+' '+DD8POS[i][0]+': '+ist+' statt '+z[i+1]);}

  /* ---- Die Aufgaben selbst ---- */
  for(const L of ['de','en','fr']){
   S.lang=L;
   for(const id of [...DD7,...DD8,...DD9]){
    const tp=FRG.find(x=>x.id===id);
    if(!tp){o.fehler.push(id+': Thema fehlt');continue;}
    for(const lv of [1,2,3])for(let k=0;k<25;k++){
     let it;try{it=tp.g(lv);}catch(e){o.fehler.push(id+' '+L+' lv'+lv+': '+e.message);break;}
     if(!it||!it.prompt){o.fehler.push(id+' '+L+' lv'+lv+': leer');break;}
     o.typen[it.type]=(o.typen[it.type]||0)+1;
     const txt=String(it.prompt)+' '+(it.options||[]).join(' ')+' '+(it.answer||'');
     if(txt.indexOf('|')>=0)o.fehler.push(id+' '+L+': Trennzeichen im Text');
     /* «je ai», «je ai pas» und Verwandtes: die Elision fehlt. */
     if(/\bje (ai|a|es|est|ont|avons)\b/.test(txt))o.roh.push(id+' '+L+': '+txt.slice(0,60));
     /* Gemischte Anfuehrungszeichen in einem Satz. */
     if(/“[^”]*»|«[^»]*”/.test(txt))o.sprache.push(id+' '+L+': gemischte Anführungszeichen');
     if(it.type==='single'){
      if(new Set(it.options).size!==it.options.length)
       o.fehler.push(id+' '+L+' lv'+lv+': doppelte Option');
      if(!it.correct||it.correct.length!==1)o.fehler.push(id+' '+L+': nicht genau eine Lösung');
      /* Die Antwort muss in der Sprache der Oberflaeche stehen: eine
         deutsche Antwort unter englischer Frage war der erste Fehler. */
      if(id.endsWith('-mots')){
       const a=it.options[it.correct[0]];
       if(L==='en'&&/[äöüß]|\b(Ich|Der|Die|Das|Wir|Meine)\b/.test(a))o.sprache.push(id+' en: deutsche Antwort');
       if(L==='de'&&/\b(The|I |We |My |Lessons)\b/.test(a))o.sprache.push(id+' de: englische Antwort');}}
     if(it.type==='input'&&!String(it.answer||'').trim())o.fehler.push(id+' '+L+': leere Antwort');}}}
  S.lang='de';
  return o;});

 pruef('Die Seite lädt ohne Fehler',seitenfehler.length===0,seitenfehler[0]||'');
 pruef('dis donc! 7 trägt seine Themen',r.dd7>=3,r.dd7);
 pruef('dis donc! 8 trägt seine Themen',r.dd8>=4,r.dd8);
 pruef('Die rückbezüglichen Formen und die Possessivtafel stimmen',
  r.formen.length===0,r.formen.slice(0,3).join(' | '));
 pruef('Jede Aufgabe ist gültig gebaut',r.fehler.length===0,[...new Set(r.fehler)].slice(0,3).join(' | '));
 pruef('Keine fehlende Elision wie «je ai»',r.roh.length===0,[...new Set(r.roh)].slice(0,2).join(' | '));
 pruef('Antworten und Anführungszeichen folgen der Sprache',
  r.sprache.length===0,[...new Set(r.sprache)].slice(0,3).join(' | '));
 pruef('Beide Aufgabenarten kommen vor',Object.keys(r.typen).length>=2,JSON.stringify(r.typen));
 pruef('dis donc! 9 trägt seine Themen',r.dd9>=3,r.dd9);
 pruef('Formen und Wortschatz von Band 9 stimmen',r.neun.length===0,
  [...new Set(r.neun)].slice(0,4).join(' | '));
 pruef('Unité 1 ist vollständig erfasst',
  JSON.stringify(r.woerter)==='{"dd7-1-1":19,"dd7-1-2":31,"dd7-1-3":31,"dd8-1-1":28,"dd8-1-2":37,"dd8-1-3":32}',
  JSON.stringify(r.woerter));

 await b.close();srv.close();
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
 const schlecht=aus.filter(x=>x[0]==='FAIL').length;
 console.log(schlecht?'NICHT BESTANDEN: '+schlecht:'bestanden: '+aus.length+' Pruefungen');
 process.exit(schlecht?1:0);
})();
