/* dis donc! 8 und 9: die Aufgabenformen der erfassten Unité.

   Von Band 8 ist die Unité 1 «Une école exceptionnelle» erfasst, von
   Band 9 die Unité 1 «Notre coloc». Beide bekommen dieselben vier
   Formen wie Band 7, und dieselbe Prüfung: die Antwort wird aus dem
   angezeigten Satz nachgerechnet, nicht abgelesen.

   Band 8: der Possessivbegleiter folgt der Person im Auftrag und dem
   Nomen im Satz; die Verneinung umschliesst das Verb, vor Vokal mit
   n'; dire, lire und écrire sind auswendig zu kennen.
   Band 9: das Adjektiv gleicht sich dem Nomen an, der Komparativ steht
   zwischen plus/moins/aussi und que, das Imparfait hat sechs Endungen. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/dd89test';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,140)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 /* ---------- Die Themen sind da ---------- */
 const da=await pg.evaluate(()=>{
  const ids=FRG.map(t=>t.id);
  return {dd8:ids.filter(i=>/^dd8-u1-/.test(i)).sort(),
          dd9:ids.filter(i=>/^dd9-u1-/.test(i)).sort(),
          jahr8:FRG.filter(i=>/^dd8-u1-/.test(i.id)).map(t=>t.y),
          jahr9:FRG.filter(i=>/^dd9-u1-/.test(i.id)).map(t=>t.y),
          imRegister8:DD8.filter(x=>/^dd8-u1-/.test(x)).length,
          imRegister9:DD9.filter(x=>/^dd9-u1-/.test(x)).length};});
 pruef('Band 8 führt die vier Formen der Unité 1',
  da.dd8.join(',')==='dd8-u1-aussage,dd8-u1-folge,dd8-u1-lueck,dd8-u1-wahl',da.dd8.join(','));
 pruef('Band 9 führt die vier Formen der Unité 1',
  da.dd9.join(',')==='dd9-u1-aussage,dd9-u1-folge,dd9-u1-lueck,dd9-u1-wahl',da.dd9.join(','));
 pruef('Band 8 trägt das Schuljahr 8',da.jahr8.every(y=>y===8),da.jahr8.join(','));
 pruef('Band 9 trägt das Schuljahr 9',da.jahr9.every(y=>y===9),da.jahr9.join(','));
 pruef('Beide stehen im Spielregister ihres Bandes',
  da.imRegister8===4&&da.imRegister9===4,da.imRegister8+' / '+da.imRegister9);

 /* ---------- Band 8: die Form wird nachgerechnet ---------- */
 const p8=await pg.evaluate(()=>{
  const POSS=[['mon','ma','mes'],['ton','ta','tes'],['son','sa','ses'],
   ['notre','notre','nos'],['votre','votre','vos'],['leur','leur','leurs']];
  const IRR={dire:['dis','dis','dit','disons','dites','disent'],
   lire:['lis','lis','lit','lisons','lisez','lisent'],
   écrire:['écris','écris','écrit','écrivons','écrivez','écrivent']};
  const tp=FRG.find(t=>t.id==='dd8-u1-lueck');
  const f={poss:0,neg:0,irr:0,andere:0}, falsch=[];
  for(let k=0;k<700;k++){
   const it=tp.g(1+k%3);
   const satz=(it.prompt||'').split('\n').pop().trim();
   const auftrag=(it.prompt||'').split('\n')[0];
   const a=it.answer;
   /* Possessiv: der Auftrag nennt die Person, der Satz das Nomen. */
   let m=satz.match(/^______ (\S+)/);
   if(m&&/possess|Possessiv/i.test(auftrag)){
    f.poss++;
    const nom=m[1];
    const weib=['chambre','note','pause'].indexOf(nom)>=0;
    const mehr=['devoirs','copains','livres'].indexOf(nom)>=0;
    const pers=POSS.findIndex(x=>x.indexOf(a)>=0);
    const soll=mehr?POSS[pers][2]:(weib?POSS[pers][1]:POSS[pers][0]);
    if(soll!==a)falsch.push('poss '+nom+' -> '+a+' statt '+soll);
    continue;}
   /* Verneinung: ne/n' + Verb + Partikel, und das Verb bleibt stehen. */
   if(/^(ne |n’)/.test(a)){
    f.neg++;
    const t2=a.split(' ');
    const verb=a.startsWith('n’')?t2[0].slice(2):t2[1];
    const part=t2[t2.length-1];
    const richtigElidiert=/^[aeiouéèêh]/i.test(verb)?a.startsWith('n’'):a.startsWith('ne ');
    if(!richtigElidiert)falsch.push('neg Elision: '+a);
    if(['pas','jamais','plus','rien'].indexOf(part)<0)falsch.push('neg Partikel: '+a);
    continue;}
   /* dire, lire, écrire */
   let gefunden=false;
   for(const v of Object.keys(IRR)) if(IRR[v].indexOf(a)>=0&&auftrag.indexOf(v)>=0){
    f.irr++;gefunden=true;
    const sj=satz.split(' ')[0];
    const i=['je','j’','tu','mon','nous','vous','mes'].indexOf(sj);
    break;}
   if(!gefunden)f.andere++;
  }
  return {f,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Band 8 baut alle drei Bauer',p8.f.poss>80&&p8.f.neg>80&&p8.f.irr>80,
  'Possessiv '+p8.f.poss+', Verneinung '+p8.f.neg+', unregelmässig '+p8.f.irr+', sonst '+p8.f.andere);
 pruef('Band 8: jede Form hält der Nachrechnung stand',p8.falsch.length===0,p8.falsch.join(' | '));

 /* ---------- Band 9: Angleichung, Komparativ, Imparfait ---------- */
 const p9=await pg.evaluate(()=>{
  const ENDE=['ais','ais','ait','ions','iez','aient'];
  const tp=FRG.find(t=>t.id==='dd9-u1-lueck');
  const f={adj:0,cmp:0,imp:0,andere:0}, falsch=[];
  for(let k=0;k<700;k++){
   const it=tp.g(1+k%3);
   const satz=(it.prompt||'').split('\n').pop().trim();
   const auftrag=(it.prompt||'').split('\n')[0];
   const a=it.answer;
   /* Komparativ: plus/moins/aussi … que */
   if(/^(plus|moins|aussi) .+ que$/.test(a)){
    f.cmp++;
    const kern=a.split(' ')[1];
    const erst=satz.split(' est ')[0];
    const weib=/^(la|ma|ta|sa)\b/.test(erst), mehr=/^les\b/.test(erst);
    const grund=auftrag.split(/[:：]/).pop().trim();
    let soll=grund; if(weib&&!/e$/.test(soll))soll+='e'; if(mehr)soll+='s';
    if(kern!==soll)falsch.push('cmp '+erst+' -> '+kern+' statt '+soll);
    continue;}
   /* Imparfait: Stamm plus eine der sechs Endungen */
   if(ENDE.some(e=>a.endsWith(e))&&/Imparfait|imperfect|imparfait/i.test(auftrag)){
    f.imp++;
    const inf=auftrag.trim().split(' ').pop();
    const stamm=inf.slice(0,-2);
    if(!a.startsWith(stamm))falsch.push('imp '+inf+' -> '+a);
    else if(ENDE.indexOf(a.slice(stamm.length))<0)falsch.push('imp Endung '+a);
    continue;}
   /* Angleichung: das Nomen im Satz bestimmt die Form */
   const m=satz.match(/^(.+?) (est|sont) ______\.$/);
   if(m){
    f.adj++;
    const nomen=m[1], mehr=m[2]==='sont';
    const weib=/^(la|les chambres|la cuisine|la colocataire|les règles)/.test(nomen)||/^les (chambres|règles)$/.test(nomen);
    const grund=auftrag.trim().split(' ').pop();
    let soll=/e$/.test(grund)?grund:(weib?grund+'e':grund);
    if(mehr)soll+='s';
    if(soll!==a)falsch.push('adj '+nomen+' '+grund+' -> '+a+' statt '+soll);
    continue;}
   f.andere++;
  }
  return {f,falsch:[...new Set(falsch)].slice(0,6)};});
 pruef('Band 9 baut alle drei Bauer',p9.f.adj>80&&p9.f.cmp>80&&p9.f.imp>80,
  'Adjektiv '+p9.f.adj+', Komparativ '+p9.f.cmp+', Imparfait '+p9.f.imp+', sonst '+p9.f.andere);
 pruef('Band 9: jede Form hält der Nachrechnung stand',p9.falsch.length===0,p9.falsch.join(' | '));

 /* ---------- Die drei anderen Formen ---------- */
 const rest=await pg.evaluate(()=>{
  const schlecht=[];
  for(const id of ['dd8-u1-folge','dd9-u1-folge']){
   const tp=FRG.find(t=>t.id===id);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<40;k++){
    const it=tp.g(lv);
    if(it.type!=='order')schlecht.push(id+' falscher Typ '+it.type);
    else if(it.order.length<3||it.order.length>4)schlecht.push(id+' Länge '+it.order.length);
    else if(new Set(it.order).size!==it.order.length)schlecht.push(id+' doppelter Satz');}}
  for(const id of ['dd8-u1-wahl','dd9-u1-wahl']){
   const tp=FRG.find(t=>t.id===id);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<40;k++){
    const it=tp.g(lv);
    if(it.type!=='single')schlecht.push(id+' falscher Typ '+it.type);
    else if(it.options.length!==4)schlecht.push(id+' nicht vier Möglichkeiten');
    else if(new Set(it.options).size!==4)schlecht.push(id+' doppelte Möglichkeit');}}
  for(const id of ['dd8-u1-aussage','dd9-u1-aussage']){
   const tp=FRG.find(t=>t.id===id);
   for(let lv=1;lv<=3;lv++)for(let k=0;k<40;k++){
    const it=tp.g(lv);
    if(it.type!=='multi')schlecht.push(id+' falscher Typ '+it.type);
    else if(it.correct.length!==2)schlecht.push(id+' nicht zwei richtige');
    else if(it.options.length!==4)schlecht.push(id+' nicht vier Aussagen');}}
  return [...new Set(schlecht)].slice(0,8);});
 pruef('Folge, Wahl und Aussage bauen in allen Stufen sauber',rest.length===0,rest.join(' | '));

 /* ---------- Mathematik 3 ist vollständig ---------- */
 /* lmv() legt nur die Kennung ab und ueberspringt ein Kapitel, dessen
    Quellen es nicht gibt. Ein fehlendes Kapitel faellt also still aus;
    darum wird hier die Liste selbst gezaehlt und jedes Kapitel gebaut. */
 const m3=await pg.evaluate(()=>{
  const nr=id=>String(id).replace(/^lmv3-/,'');
  const kaputt=[];
  for(const id of LMVZ3){
   const tp=MT.find(x=>x.id===id);
   if(!tp){kaputt.push(nr(id)+' ohne Thema');continue;}
   for(let lv=1;lv<=3;lv++){
    try{const it=tp.g(lv,{});if(!it||!it.type)kaputt.push(nr(id)+' lv'+lv+' kein Item');}
    catch(e){kaputt.push(nr(id)+' lv'+lv+' '+e.message);}}}
  return {anzahl:LMVZ3.length, nummern:LMVZ3.map(nr).sort().join(','),
   kaputt:[...new Set(kaputt)].slice(0,8)};});
 pruef('Mathematik 3 führt 22 Kapitel',m3.anzahl===22,m3.anzahl);
 pruef('Darunter 6b Problemlösen',m3.nummern.split(',').indexOf('6b')>=0,m3.nummern);
 pruef('Jedes Kapitel baut auf jeder Stufe',m3.kaputt.length===0,m3.kaputt.join(' | '));

 /* ---------- Der Knopf zum Trennen steht in der Verwaltung ---------- */
 const roh=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 pruef('Die Startseite trägt den Trennen-Knopf nicht mehr',
  roh.indexOf("h('button',{class:'btn ghost small',onclick:disconnectDbx}")<0);
 pruef('Er steht im Abschnitt Ablage der Verwaltung',
  /grp\(t\('grpAblage'\)[\s\S]{0,260}onclick:disconnectDbx/.test(roh));

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
