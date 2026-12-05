/* Das Satzzeichen am Satzende entscheidet nicht ueber richtig und falsch.

   Johannes hat am 1. Dezember 2026 gemeldet, die App werte «J'ouvre la
   porte» als falsch. Der Wortschatz des Verlags fuehrt den Eintrag mit
   Punkt, und der Vergleich verlangte ihn. Geprueft wird jetzt: der Punkt,
   das Ausrufe- und das Fragezeichen am Schluss zaehlen nicht mehr, in
   beiden Richtungen, und alles andere bleibt so streng wie vorher. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-satzzeichen';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
for(const f of ['vocabulaire.enc','prononciation.enc']){
 const p=path.join(W,f);if(fs.existsSync(p))fs.copyFileSync(p,path.join(D,f));}
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
 pruef('Die App kennt den Helfer',/function ohneSchlusszeichen\(/.test(roh));
 /* Seit V159 liegt die Apostroph-Angleichung um den Vergleich herum,
    darum steht zwischen Helfer und Vergleich moeglicherweise normApo. */
 pruef('Der Vergleich benutzt ihn',
  /ohneSchlusszeichen\(String\(a\)\)\.trim\(\)\)?===vka?\b/.test(roh));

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

 /* Der Helfer selbst. */
 const h=await pg.evaluate(()=>{
  const f=ohneSchlusszeichen;
  return {punkt:f("J'ouvre la porte."),ruf:f('Viens !'),frage:f('Ça va ?'),
   drei:f('Et alors…'),nichts:f('la porte'),innen:f('Oui, merci.'),
   nurZeichen:f('?'),leer:f('')};});
 pruef('Der Punkt faellt weg',h.punkt==="J'ouvre la porte",h.punkt);
 pruef('Das Ausrufezeichen faellt weg',h.ruf==='Viens',h.ruf);
 pruef('Das Fragezeichen faellt weg',h.frage==='Ça va',h.frage);
 pruef('Die Auslassungspunkte fallen weg',h.drei==='Et alors',h.drei);
 pruef('Ohne Zeichen bleibt alles stehen',h.nichts==='la porte',h.nichts);
 pruef('Das Komma im Satz bleibt',h.innen==='Oui, merci',h.innen);
 pruef('Ein reines Satzzeichen bleibt stehen',h.nurZeichen==='?',h.nurZeichen);
 pruef('Leer bleibt leer',h.leer==='',JSON.stringify(h.leer));

 /* Der Vergleich, wie ihn das Tippfeld anstellt. */
 const v=await pg.evaluate(()=>{
  const gleich=(a,eingabe,fr)=>{
   const vv=String(eingabe).trim();const vk=ohneSchlusszeichen(vv);
   return [a].some(x=>String(x).trim()===vv
    ||ohneSchlusszeichen(String(x)).trim()===vk
    ||(fr&&normFr(x)===normFr(vv))
    ||(fr&&normFr(ohneSchlusszeichen(x))===normFr(vk)));};
  return {
   ohnePunkt:gleich("J'ouvre la porte.","J'ouvre la porte",true),
   mitPunkt:gleich("J'ouvre la porte.","J'ouvre la porte.",true),
   typoApostroph:gleich("J'ouvre la porte.","J’ouvre la porte",true),
   klein:gleich("J'ouvre la porte.","j'ouvre la porte",true),
   deutschOhnePunkt:gleich('Ich öffne die Tür.','Ich öffne die Tür',false),
   deutschMitPunkt:gleich('Ich öffne die Tür.','Ich öffne die Tür.',false),
   ruf:gleich('Viens !','Viens',true),
   /* Streng bleibt streng: ein anderes Wort, ein fehlender Artikel, ein
      fehlender Akzent und ein Komma mitten im Satz zaehlen weiter. */
   falschesWort:gleich("J'ouvre la porte.","J'ouvre la fenêtre",true),
   ohneArtikel:gleich("J'ouvre la porte.","J'ouvre porte",true),
   ohneAkzent:gleich('la récréation','la recreation',true),
   kommaFehlt:gleich('Oui, merci.','Oui merci',true),
   nurPunkt:gleich('.','!',false)};});
 pruef('Ohne Punkt gilt als richtig',v.ohnePunkt===true);
 pruef('Mit Punkt gilt weiterhin',v.mitPunkt===true);
 pruef('Der typografische Apostroph gilt',v.typoApostroph===true);
 pruef('Kleinschreibung gilt im Französischen',v.klein===true);
 pruef('Auch Deutsch ohne Punkt gilt',v.deutschOhnePunkt===true);
 pruef('Deutsch mit Punkt gilt weiterhin',v.deutschMitPunkt===true);
 pruef('Das Ausrufezeichen am Schluss zählt nicht',v.ruf===true);
 pruef('Ein falsches Wort bleibt falsch',v.falschesWort===false);
 pruef('Ein fehlender Artikel bleibt falsch',v.ohneArtikel===false);
 pruef('Ein fehlender Akzent bleibt falsch',v.ohneAkzent===false);
 pruef('Ein fehlendes Komma im Satz bleibt falsch',v.kommaFehlt===false);
 pruef('Ein reines Satzzeichen wird nicht verwechselt',v.nurPunkt===false);

 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s2,n,x] of aus){if(s2==='FAIL')schlecht++;console.log(s2+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
