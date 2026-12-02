/* Die Aussprache-Aufgaben.

   Die Erfassung des Lehrmittels haelt den Inhalt der Serien «Accent sur
   la prononciation», nicht aber die angekreuzten Kaestchen: von 224
   Aufgaben tragen 28 die Loesung des Verlags im Text, als Pfeil hinter
   dem Wort. Die uebrigen leitet tools/aussprache.py aus der Schreibweise
   ab. Dieser Test prueft die Regel an Faellen, die von Hand entschieden
   sind, und die Aufgaben selbst auf Schluessigkeit. Entscheid von Urs am
   2.12.2026: ableiten ja, raten nein. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-laut';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');

 /* 1. Der Geheimtext liegt bei, der Klartext nicht. */
 pruef('prononciation.enc liegt im Baum',fs.existsSync(path.join(W,'prononciation.enc')));
 const gi=fs.readFileSync(path.join(W,'.gitignore'),'utf8');
 pruef('Der Klartext ist ausgeschlossen',/^prononciation\.json$/m.test(gi));
 const enc=fs.readFileSync(path.join(W,'prononciation.enc'));
 pruef('Der Geheimtext traegt Nonce und Siegel',enc.length>28,enc.length+' Bytes');
 /* Kein Wort des Lehrmittels steht im offenen Baum. */
 const KLARTEXT=path.join(W,'prononciation.json');
 const ausgeben=()=>{let schlecht=0;
  for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
  console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
  return schlecht;};
 /* Der Klartext des Lehrmittels liegt nicht im offenen Repository. Ohne
    ihn laeuft dieser Teil nicht, und der Lauf auf GitHub soll daran
    nicht scheitern. Geprueft wird dort, was im Baum liegt. */
 if(!fs.existsSync(KLARTEXT)){
  const schlecht=ausgeben();
  console.log('uebersprungen: '+path.basename(KLARTEXT)+' liegt nicht vor');
  process.exit(schlecht?1:0);}
 const klar=JSON.parse(fs.readFileSync(path.join(W,'prononciation.json'),'utf8'));
 const proben=klar.themen.slice(0,3).flatMap(t=>t.items.slice(0,2).map(i=>i.t));
 pruef('Kein Aufgabentext steht im Klartext in der App',
  !proben.some(p=>roh.includes(p)),proben.filter(p=>roh.includes(p)).join(' | '));

 /* 2. Die Aufgaben selbst. */
 const themen=klar.themen;
 pruef('Es gibt Themen',themen.length>=5,themen.length);
 const items=themen.flatMap(t=>t.items);
 pruef('Es gibt Aufgaben',items.length>=40,items.length);
 pruef('Jede Aufgabe traegt Text, Antwort und Felder',
  items.every(i=>i.t&&i.k&&Array.isArray(i.o)&&i.o.length>1));
 pruef('Die Antwort steht unter den Feldern',
  items.every(i=>i.o.indexOf(i.k)>=0),
  items.filter(i=>i.o.indexOf(i.k)<0).map(i=>i.t+' -> '+i.k).slice(0,3).join(' | '));
 pruef('Kein Thema hat nur eine Antwort',
  themen.every(t=>new Set(t.items.map(i=>i.k)).size>=2),
  themen.filter(t=>new Set(t.items.map(i=>i.k)).size<2).map(t=>t.id).join(','));
 pruef('Keine Aufgabe doppelt sich',
  new Set(items.map(i=>i.f+'|'+i.t)).size===items.length,
  items.length-new Set(items.map(i=>i.f+'|'+i.t)).size);
 pruef('Kein Erfassungsgeruest ist durchgerutscht',
  !items.some(i=>/^Felder\s*:|je prononce \[|→|->/.test(i.t)),
  items.filter(i=>/^Felder\s*:|je prononce \[|→/.test(i.t)).map(i=>i.t).slice(0,3).join(' | '));
 const vomVerlag=items.filter(i=>i.q==='verlag').length;
 pruef('Ein Teil der Antworten stammt vom Verlag',vomVerlag>=20,vomVerlag+' von '+items.length);
 pruef('Es gibt virelangues',(klar.virelangues||[]).length>=3,(klar.virelangues||[]).length);

 /* 3. Die Regel an Faellen, die von Hand entschieden sind. */
 const srv=http.createServer((q,r)=>{try{
  const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
  let inhalt;try{inhalt=fs.readFileSync(f);}catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}catch(e){try{r.writeHead(500);}catch(_){}r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const fehler=[];pg.on('pageerror',e=>fehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);
 pruef('Die Seite laedt ohne Fehler',fehler.length===0,fehler.join(' | '));

 /* Die bekannten Antworten, von Hand geprueft (ou = /u/, u = /y/). */
 const faelle=[
  ['les chaussures de la duchesse','u'],   /* chaussures hat au, nicht ou */
  ['un loup rusé','beide'],
  ['un duc russe','u'],
  ['Tigrou est tout chou','ou'],
  ['au-dessus des nuages','u'],
  ['jouer et juger','beide']];
 const ouu=themen.find(t=>t.art==='ou-u');
 pruef('Die ou-u-Serie ist da',!!ouu);
 if(ouu){
  const karte={};for(const i of ouu.items)karte[i.t.replace(/\s*\([^)]*\)/,'').trim()]=i.k;
  for(const [t,k] of faelle){
   if(karte[t]===undefined)continue;
   pruef('Regel: '+t,karte[t]===k,'erwartet '+k+', gebaut '+karte[t]);}}

 const ee=themen.find(t=>t.art==='e-ai-e');
 if(ee){
  const karte={};for(const i of ee.items)karte[i.t]=i.k;
  for(const [t,k] of [['la générosité','é'],['fidèle','è'],['la mère','è'],['les années','é'],['étudier','é']]){
   if(karte[t]===undefined)continue;
   pruef('Regel: '+t,karte[t]===k,'erwartet '+k+', gebaut '+karte[t]);}}

 /* 4. Die App traegt den Weg: Geheimtext, Spiel und Texte. */
 pruef('Die App entschluesselt prononciation.enc',/function pronEntschluesseln/.test(roh)
  &&/fetch\('prononciation\.enc'/.test(roh));
 pruef('Derselbe Schluessel wie beim Wortschatz',/async function ddvUndLaute\(sch\)/.test(roh));
 pruef('Die Themen gehen in ein eigenes Spiel',/const LAUT_GAME=/.test(roh)
  &&/LAUT_GAME\.gen\.topics=LAUTIDS/.test(roh));
 pruef('Das Spiel steht in der Liste',/FRV_GAME,LAUT_GAME,FRG_GAME/.test(roh));
 for(const k of ['laut_title'])
  pruef('Der Text '+k+' steht in drei Sprachen',
   ['de','en','fr'].every(l=>new RegExp('T\\.'+l+'\\.'+k+'=').test(roh)));
 pruef('Die Aufgabe spielt den Ton vor',/sound:x\.t,soundPre:true/.test(roh));
 pruef('Englische Woerter sprechen englisch',/spr=x\.spr\|\|'fr'/.test(roh));
 pruef('Die virelangues sind ein Nachsprechen',/mode:'repeat'/.test(roh)
  &&/id:'dd-virelangues'/.test(roh));

 /* 5. Kein Satz der neuen Texte beginnt mit einem W-Wort. */
 const ww=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Weshalb|Why|When|What|Who|Where|How|Which|Whose)\b/;
 const schlecht=[];
 for(const m of roh.matchAll(/T3\('([^']*\|[^']*\|[^']*)'\)/g)){
  for(const teil of m[1].split('|')) for(const satz of teil.split(/(?<=[.!?])\s+/)){
   const s2=satz.trim();
   if(ww.test(s2)&&!s2.endsWith('?'))schlecht.push(s2.slice(0,40));}}
 pruef('Kein Satz beginnt mit einem W-Wort',schlecht.length===0,schlecht.slice(0,3).join(' | '));

 await b.close();srv.close();
 const fail=aus.filter(r=>r[0]==='FAIL');
 for(const r of aus)console.log(r[0]+' '+r[1]+(r[2]?'  ['+r[2]+']':''));
 console.log(fail.length?('FAIL '+fail.length+' von '+aus.length):('bestanden: '+aus.length+' Pruefungen'));
 process.exit(fail.length?1:0);
})();
