/* Die Stufe muss wirken.

   Johannes hat gemeldet, die neuen Spiele seien zu schwer. Der Grund war,
   dass die Generatoren die Stufe des Startbildschirms nicht auswerteten und
   blind aus dem ganzen Vorrat zogen. Geprueft wird jetzt: «Leicht» liefert
   im Schnitt leichtere Aufgaben als «Schwer», jede Stufe liefert ueberhaupt
   Aufgaben, und kein Thema bleibt auf einer Stufe leer. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-stufen';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
for(const f of ['vocabulaire.enc','prononciation.enc','sprachstarken.enc']){
 const p=path.join(W,f);if(fs.existsSync(p))fs.copyFileSync(p,path.join(D,f));}
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
 pruef('Der Generator kennt die Stufen',/const vorrat=lv=>/.test(roh));
 pruef('Die Aussprache kennt die Stufen',/stufeVon:\(it\)=>/.test(roh));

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
 pruef('Jede Aufgabe trägt eine Stufe',
  daten.items.every(x=>x.d===1||x.d===2||x.d===3),
  daten.items.filter(x=>![1,2,3].includes(x.d)).length+' ohne');
 const verteilt={};for(const x of daten.items)verteilt[x.d]=(verteilt[x.d]||0)+1;
 pruef('Alle drei Stufen kommen vor',[1,2,3].every(k=>verteilt[k]>50),JSON.stringify(verteilt));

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
  ds7Anmelden(d);
  /* Je Thema und Stufe 60 Aufgaben ziehen und die Laenge messen: eine
     leichte Aufgabe ist kuerzer und hat weniger Moeglichkeiten. */
  const mass={1:[],2:[],3:[]};let leer=0,themenLeer=[];
  for(const tp of DS7T){
   for(const lv of [1,2,3]){
    let n=0,summe=0;
    for(let i=0;i<60;i++){
     const it=tp.g(lv,{});
     if(!it||!it.prompt){leer++;continue;}
     n++;summe+=String(it.prompt).length+(it.options?it.options.length*8:14);
    }
    if(!n)themenLeer.push(tp.id+'@'+lv);else mass[lv].push(summe/n);
   }}
  const mittel=k=>mass[k].reduce((a,x)=>a+x,0)/(mass[k].length||1);
  /* Je Thema: ist Leicht wirklich leichter als Schwer? */
  let besser=0,schlechter=0;
  for(let i=0;i<mass[1].length;i++){
   if(mass[1][i]<mass[3][i])besser++;else if(mass[1][i]>mass[3][i])schlechter++;}
  return {leer,themenLeer,m1:Math.round(mittel(1)),m2:Math.round(mittel(2)),
   m3:Math.round(mittel(3)),besser,schlechter,themen:DS7T.length};},daten);

 pruef('Keine leeren Aufgaben',r.leer===0,r.leer);
 pruef('Jedes Thema liefert auf jeder Stufe',r.themenLeer.length===0,r.themenLeer.join(' '));
 pruef('Leicht ist im Schnitt leichter als Mittel',r.m1<r.m2,r.m1+' < '+r.m2);
 pruef('Mittel ist im Schnitt leichter als Schwer',r.m2<r.m3,r.m2+' < '+r.m3);
 pruef('In der Mehrheit der Themen ist Leicht leichter als Schwer',
  r.besser>r.schlechter,r.besser+' gegen '+r.schlechter+' von '+r.themen);
 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
