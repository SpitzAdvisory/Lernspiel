/* Der Wortschatz hinter dem Kennwort.

   Die Eintraege sind die Zusammenstellung des Lehrmittelverlags und
   stehen darum nicht mehr offen in index.html, sondern verschluesselt
   in vocabulaire.enc. Geprueft wird dreierlei: die App traegt die
   Woerter nirgends im Klartext, sie laeuft ohne sie weiter, und mit dem
   Schluessel stehen alle Themen wieder da. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-ws';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
 /* Stichproben aus drei Baenden, jede nur im Wortschatz und nirgends
    in der Grammatik: «se brosser les dents» etwa steht auch in der
    Uebung zu den rueckbezueglichen Verben und taugt darum nicht. */
 const proben=['une histoire','la colocation','un internat','la récréation',
               'le colocataire','un apprentissage','la tablette numérique'];
 const drin=proben.filter(x=>roh.includes(x));
 pruef('Kein Eintrag steht im Klartext in der App',drin.length===0,drin.join(' | '));
 pruef('Die App kennt das Anmelden',/function ddvAnmelden\(/.test(roh));
 pruef('Die App kennt das Freischalten',/async function wortschatzFreischalten\(/.test(roh));

 const encPfad=path.join(W,'vocabulaire.enc'), schlPfad=path.join(W,'schluessel.txt');
 const habeBeides=fs.existsSync(encPfad)&&fs.existsSync(schlPfad);
 pruef('Der Geheimtext liegt bereit',fs.existsSync(encPfad));
 if(habeBeides)fs.copyFileSync(encPfad,path.join(D,'vocabulaire.enc'));

 const srv=http.createServer((q,r)=>{try{
  const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
  let inhalt;try{inhalt=fs.readFileSync(f);}catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}catch(e){try{r.writeHead(500);}catch(_){}r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const vorher=await pg.evaluate(()=>({
  ddv:DDV.length,
  themen:FRTOPICS.filter(x=>/^dd[789]-\d/.test(x.id)).length,
  eigene:FRTOPICS.length,
  spielGeht:(()=>{try{return !!FRTOPICS[0].g(1);}catch(e){return String(e).slice(0,80);}})()}));
 pruef('Ohne Schlüssel kein Wortschatz',vorher.ddv===0&&vorher.themen===0,
  vorher.ddv+' Einträge, '+vorher.themen+' Themen');
 pruef('Die eigenen Wortschatzthemen bleiben',vorher.eigene===10,vorher.eigene);
 pruef('Eine Aufgabe lässt sich trotzdem bauen',vorher.spielGeht===true,vorher.spielGeht);

 if(habeBeides){
  const schl=fs.readFileSync(schlPfad,'utf8').trim();
  const nach=await pg.evaluate(async s=>{
   try{
    const liste=await wortschatzEntschluesseln(s);
    const n=ddvAnmelden(liste);
    return {n,ddv:DDV.length,
     themen:FRTOPICS.filter(x=>/^dd[789]-\d/.test(x.id)).length,
     imSpiel:FRV_GAME.gen.topics.filter(id=>/^dd[789]-\d/.test(id)).length,
     eintraege:DDV.reduce((a,t)=>a+t[5].length,0),
     aufgabe:(()=>{try{const tp=FRTOPICS.find(x=>x.id==='dd7-1-1');return !!tp.g(1);}
                   catch(e){return String(e).slice(0,80);}})()};
   }catch(e){return {fehler:String(e).slice(0,160)};}},schl);
  pruef('Mit dem Schlüssel wird der Geheimtext lesbar',!nach.fehler,nach.fehler);
  if(!nach.fehler){
   pruef('Alle Themen sind angemeldet',nach.themen===51,nach.themen+' von 51');
   pruef('Alle Einträge sind da',nach.eintraege===1740,nach.eintraege+' von 1740');
   pruef('Das Spiel kennt die Themen jetzt',nach.imSpiel===51,nach.imSpiel+' von 51');
   pruef('Eine Aufgabe daraus lässt sich bauen',nach.aufgabe===true,nach.aufgabe);
   /* Zweimal anmelden darf die Themen nicht doppeln. */
   const zwei=await pg.evaluate(()=>{const v=ddvAnmelden(DDV.slice());
    return {v,themen:FRTOPICS.filter(x=>/^dd[789]-\d/.test(x.id)).length};});
   pruef('Zweimal anmelden doppelt nichts',zwei.v===0&&zwei.themen===51,
    zwei.v+' / '+zwei.themen);}
  /* Ein falscher Schlüssel darf nichts durchlassen. */
  const falsch=await pg.evaluate(async()=>{
   const s=btoa(String.fromCharCode(...new Uint8Array(32)));
   try{await wortschatzEntschluesseln(s);return 'durchgelassen';}catch(e){return 'abgewiesen';}});
  pruef('Ein falscher Schlüssel wird abgewiesen',falsch==='abgewiesen',falsch);
 }
 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
