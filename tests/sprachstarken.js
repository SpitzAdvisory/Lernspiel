/* Deutsch: Die Sprachstarken 7.

   Geprueft wird, dass der Datensatz des Verlags verschluesselt reist, dass
   aus ihm 13 Themen entstehen, dass jedes Thema seine Theorie auf der Karte
   traegt und dass die erzeugten Aufgaben in sich stimmen: eine Auswahl hat
   ihre richtige Antwort unter den Optionen, eine Eingabe hat eine Antwort,
   und kein Aufgabentext steht im Klartext in der App. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-sprachstarken';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
for(const f of ['vocabulaire.enc','prononciation.enc','sprachstarken.enc']){
 const p=path.join(W,f);if(fs.existsSync(p))fs.copyFileSync(p,path.join(D,f));}
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
 pruef('Die App kennt das Entschlüsseln',/async function ds7Entschluesseln\(/.test(roh));
 pruef('Die App kennt das Anmelden',/function ds7Anmelden\(/.test(roh));
 pruef('Die Freischaltung ruft es',/ds7Anmelden\(await ds7Entschluesseln\(sch\)\)/.test(roh));
 pruef('mtopic kennt die Themen',/DS7T\.find\(x=>x\.id===id\)/.test(roh));
 pruef('Die drei Spiele stehen in der Liste',
  (roh.match(/DEP_GAME,DE_GAME,DS6_GAME,DS7_GAME,DS8_GAME,DS9_GAME,/g)||[]).length===2);
 pruef('Der Titel steht in drei Sprachen',
  [6,7,8,9].every(j=>['de','en','fr'].every(l=>roh.indexOf('T.'+l+'.ds'+j+'_title=')>=0)));
 pruef('Die verschlüsselte Datei liegt bereit',fs.existsSync(path.join(W,'sprachstarken.enc')));
 pruef('Der Klartext steht nicht im Repositorium',
  fs.readFileSync(path.join(W,'.gitignore'),'utf8').includes('sprachstarken.json'));

 const KLARTEXT=path.join(W,'sprachstarken.json');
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
 const daten=JSON.parse(fs.readFileSync(path.join(W,'sprachstarken.json'),'utf8'));
 pruef('Der Datensatz trägt Merkkästen aus vier Bänden',(daten.merk||[]).length>=43,(daten.merk||[]).length);
 pruef('Die Zuordnung in Band 6 ist als eigene gekennzeichnet',
  (daten.merk||[]).filter(m=>m.j===6).every(m=>m.text.indexOf('Zuordnung des Merkkastens zum Bereich von mir')>=0),
  (daten.merk||[]).filter(m=>m.j===6).length);
 pruef('Alle vier Bände sind vertreten',
  [6,7,8,9].every(j=>daten.items.some(x=>x.j===j)),
  [6,7,8,9].map(j=>j+':'+daten.items.filter(x=>x.j===j).length).join(' '));
 pruef('Die Konjugationstabellen nennen Verb, Person und Zeit',
  daten.items.filter(x=>/^Bilde die Personalform von /.test(x.p)).length>300,
  daten.items.filter(x=>/^Bilde die Personalform von /.test(x.p)).length);
 pruef('Keine Aufgabe nennt nur ein Pronomen',
  daten.items.filter(x=>/^(ich|du|wir|ihr|sie|er\/sie\/es) ___$/.test(x.p)).length===0,
  daten.items.filter(x=>/^(ich|du|wir|ihr|sie|er\/sie\/es) ___$/.test(x.p)).length);
 pruef('Der Datensatz trägt Aufgaben',(daten.items||[]).length>9800,(daten.items||[]).length);
 pruef('Open World 1 bis 3 sind dabei',
  daten.items.filter(x=>x.w==='ow').length>2000,
  daten.items.filter(x=>x.w==='ow').length);

 /* Kein Aufgabentext darf im Klartext in der App stehen. */
 const stichproben=daten.items.slice(0,400).map(x=>String(x.p).split('\n')[0])
  .filter(x=>x.length>40);
 const drin=stichproben.filter(x=>roh.indexOf(x)>=0);
 pruef('Kein Aufgabentext steht im Klartext in der App',drin.length===0,drin.slice(0,2).join(' | '));

 const srv=http.createServer((q,r)=>{
  let inhalt=null;
  try{inhalt=fs.readFileSync(path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]));}
  catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(d=>{
  const n=ds7Anmelden(d);
  const zweimal=ds7Anmelden(d);        /* darf die Themen nicht doppeln */
  let ohneTheorie=[],kaputt=[],leer=0,auswahl=0,eingabe=0;
  for(const tp of DS7T){
   /* Drei Bereiche von Band 6 haben in der Erfassung keinen Merkkasten. */
   const ohneKasten=['ds6-wortarten','ds6-gross-und-kleinschreibung','ds6-daz'];
   if(ohneKasten.indexOf(tp.id)<0&&(!tp.c||!tp.c[0]||tp.c[0].length<60))ohneTheorie.push(tp.id);
   for(let i=0;i<60;i++){
    const it=tp.g(2,{});
    if(!it||!it.prompt){leer++;continue;}
    if(it.type==='single'){
     auswahl++;
     const idx=(it.correct||[])[0];
     if(!Array.isArray(it.options)||it.options.length<2||idx==null
        ||it.options[idx]==null||it.options[idx]==='')kaputt.push(tp.id);
     else if(new Set(it.options).size!==it.options.length)kaputt.push(tp.id+' doppelte Option');
    }else if(it.type==='input'){
     eingabe++;
     if(!it.answer||!Array.isArray(it.accept)||!it.accept.length)kaputt.push(tp.id+' Eingabe ohne Antwort');
    }else kaputt.push(tp.id+' unbekannter Typ '+it.type);
   }}
  return {n,zweimal,anzahl:DS7T.length,ids:DS7T.map(x=>x.id),
   imSpiel:DS_SPIELE.reduce((a,g)=>a+(g.gen.topics||[]).length,0),
   jeSpiel:DS_SPIELE.map(g=>g.jahr+':'+(g.gen.topics||[]).length).join(' '),
   ow:OW_NEU.length,
   owJe:[[7,OW_GAME],[8,OW2_GAME],[9,OW3_GAME]]
     .map(([j,g])=>j+':'+(g.gen.topics||[]).filter(id=>/^ow[0-9]-/.test(id)).length).join(' '),
   jahre:DS7T.map(tp=>tp.y).filter((v,i,a)=>a.indexOf(v)===i).sort(),
   findet:DS7T.every(tp=>mtopic(tp.id)===tp),
   ohneTheorie,kaputt:kaputt.slice(0,5),kaputtN:kaputt.length,leer,auswahl,eingabe,
   titelDe:(()=>{const alt=S.lang;S.lang='de';const x=DS9_GAME.title;S.lang=alt;return x;})()};},daten);

 pruef('Dreiundsechzig Bereiche werden angemeldet',r.n===63,r.n);
 pruef('Ein zweiter Aufruf doppelt nichts',r.zweimal===0&&r.anzahl===42,r.zweimal+' / '+r.anzahl);
 pruef('Jedes Spiel führt nur seinen Band',r.jeSpiel==='6:11 7:13 8:11 9:7',r.jeSpiel);
 pruef('Die Jahrgänge sind 6 bis 9',r.jahre.join(',')==='6,7,8,9',r.jahre.join(','));
 pruef('Die Spiele kennen alle Themen',r.imSpiel===42,r.imSpiel);
 pruef('Open World bringt dreimal sieben Units',r.ow===21,r.ow);
 pruef('Jedes Open-World-Spiel führt seinen Band',r.owJe==='7:7 8:7 9:7',r.owJe);
 pruef('mtopic findet jedes Thema',r.findet===true);
 pruef('Jedes Thema mit erfasstem Merkkasten trägt seine Theorie',
  r.ohneTheorie.length===0,r.ohneTheorie.join(', '));
 pruef('Keine leeren Aufgaben',r.leer===0,r.leer);
 pruef('Keine fehlerhaften Aufgaben',r.kaputtN===0,r.kaputt.join(' | '));
 pruef('Es gibt Auswahl- und Eingabeaufgaben',r.auswahl>0&&r.eingabe>0,r.auswahl+' / '+r.eingabe);
 pruef('Der deutsche Titel stimmt',r.titelDe==='Deutsch: Die Sprachstarken 9',r.titelDe);
 pruef('Die Themen-Ids nennen ihren Band',r.ids.every(x=>/^ds[6789]-[a-z0-9-]+$/.test(x)),r.ids.length);

 /* Ohne Schlüssel bleibt das Spiel leer und wirft nicht. */
 const ohne=await pg.evaluate(async()=>{
  try{await ds7Entschluesseln('nicht-base64-!!');return 'kein Fehler';}
  catch(e){return 'Fehler gefangen';}});
 pruef('Ein falscher Schlüssel wirft kontrolliert',ohne==='Fehler gefangen',ohne);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
