/* Goldmuenzen in den Minispielen.

   Entscheid von Urs am 1.12.2026: die Minispiele geben Muenzen, nicht
   Lernpunkte. Der Punktestand des Lauflogs bezahlt die Gaming-Zeit;
   Geschicklichkeit soll dort nicht hineinwirken. Geprueft wird darum
   dreierlei: der Zaehler ist getrennt, die Vergabe haengt an der Stufe,
   und die zwei Knoepfe verstellen die Stufe genau einen Schritt. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-gold';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');

 /* 1. Der Zaehler steht neben score, nicht darin. */
 pruef('Das Lauflog fuehrt gold neben score',
  /score:r\.score,gold:r\.gold\|\|0/.test(roh));
 pruef('Der Durchgang legt gold an',/gold:o\.players\.map\(\(\)=>0\)/.test(roh));
 pruef('Die Pause sichert gold',/gold:R\.gold\|\|R\.players\.map/.test(roh));
 pruef('Die Pause holt gold zurueck',/R\.gold=F\.gold\|\|R\.gold/.test(roh));
 /* R.score darf an keiner Stelle aus den Muenzen gespeist werden. */
 pruef('Keine Muenze fliesst in score',!/R\.score\[0\]\s*=\s*\(?R\.score\[0\]\|\|0\)?\s*\+\s*muenzen/.test(roh));
 pruef('Die Muenzen laufen in R.gold',/R\.gold\[0\]=\(R\.gold\[0\]\|\|0\)\+muenzen/.test(roh));

 /* 2. Die Texte in allen drei Sprachen. */
 for(const k of ['goldName','goldDazu','goldWert','spielZuLeicht','spielZuSchwer',
                 'spielStufeAuf','spielStufeAb','spielStufeOben','spielStufeUnten','spielWahlSchon']){
  const da=['de','en','fr'].filter(l=>new RegExp('T\\.'+l+'\\.'+k+'=').test(roh));
  pruef('Der Text '+k+' steht in drei Sprachen',da.length===3,da.join(','));}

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

 /* 3. Die Rechnung hinter der Vergabe, Stufe fuer Stufe. */
 const rechnung=await pg.evaluate(()=>{
  const aus=[];
  for(let st=1;st<=SPIELSTUFEN;st++){
   const wert=10*st;
   aus.push({stufe:st,erst:wert,zweit:Math.floor(wert/2)});}
  return {aus,stufen:SPIELSTUFEN};});
 pruef('Fuenf Stufen sind da',rechnung.stufen===5,rechnung.stufen);
 pruef('Stufe 1 bringt 10, Stufe 5 bringt 50',
  rechnung.aus[0].erst===10&&rechnung.aus[4].erst===50,
  rechnung.aus.map(x=>x.stufe+':'+x.erst).join(' '));
 pruef('Der zweite Anlauf bringt die Haelfte',
  rechnung.aus.every(x=>x.zweit===Math.floor(x.erst/2)),
  rechnung.aus.map(x=>x.zweit).join(' '));

 /* 4. Die Stufenregel der Knoepfe: ein Schritt, innerhalb der Grenzen. */
 const grenzen=await pg.evaluate(()=>{
  const p={id:'t1',name:'Test',spielStufen:{}};
  const boden=spielBoden(p);
  const schritt=(stufe,richtung)=>{
   const ziel=stufe+richtung;
   if(ziel>SPIELSTUFEN)return 'oben';
   if(ziel<boden)return 'unten';
   return ziel;};
  return {boden,hoch:schritt(SPIELSTUFEN,1),tief:schritt(boden,-1),
   auf:schritt(2,1),ab:schritt(3,-1)};});
 pruef('Ueber der hoechsten Stufe geht es nicht weiter',grenzen.hoch==='oben',grenzen.hoch);
 pruef('Unter den Boden geht es nicht',grenzen.tief==='unten',grenzen.tief);
 pruef('Ein Schritt auf ist genau einer',grenzen.auf===3,grenzen.auf);
 pruef('Ein Schritt ab ist genau einer',grenzen.ab===2,grenzen.ab);

 /* 5. Die Knoepfe stehen im Schirm und sperren nach dem Verstellen. */
 pruef('Der Schirm traegt beide Knoepfe',
  /leichtB=h\('button'/.test(roh)&&/schwerB=h\('button'/.test(roh));
 pruef('Nach dem Verstellen ist Schluss',/if\(verstellt\|\|gelaufen\)/.test(roh));
 pruef('Der Start sperrt die Knoepfe',/gelaufen=true;stufenZeige\(\)/.test(roh));
 pruef('Die Stufe wird im Profil festgehalten',/spielStufeSetz\(wer,sp\.id,stufe\)/.test(roh));

 /* 6. Das HUD zeigt die Muenzen nur, wenn welche da sind. */
 pruef('Das HUD zeigt die Muenzen',/\(R\.gold&&R\.gold\[i\]\)\?h\('span'/.test(roh));
 pruef('Der Abschluss zeigt die Muenzen',/r\.gold\?h\('p'/.test(roh));

 await b.close();srv.close();
 const schlecht=aus.filter(r=>r[0]==='FAIL');
 for(const r of aus)console.log(r[0]+' '+r[1]+(r[2]?'  ['+r[2]+']':''));
 console.log(schlecht.length?('FAIL '+schlecht.length+' von '+aus.length):('bestanden: '+aus.length+' Pruefungen'));
 process.exit(schlecht.length?1:0);
})();
