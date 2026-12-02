/* Wochenspiel, Adventskalender und Kraefte.

   Entscheid von Urs am 2.12.2026: die Kraefte wirken nur in den
   Minispielen und bei den Goldmuenzen, nie auf den Lernpunktestand.
   Geprueft wird darum zuerst diese Grenze, dann die Kalenderregeln
   und die Kalenderwoche. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-advent';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const roh=fs.readFileSync(path.join(W,'index.html'),'utf8');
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

 /* 1. Die Grenze: keine Kraft fasst den Lernpunktestand an. */
 pruef('Keine Kraft schreibt in R.score',
  !/kraftAn\.[a-z]+[^\n]*R\.score/.test(roh)&&!/R\.score[^\n]*kraftAn\./.test(roh));
 pruef('Die Kraefte wirken auf den Muenzwert',
  /kraftAn\.muenzregen\?2:1/.test(roh));
 pruef('Der Schild haelt die Stufe',/kraftAn\.schild\?null:spielStufeNachLauf/.test(roh));
 pruef('Die Zweite Chance loescht den Versuch',/if\(kraftAn\.nochmal\)\{kraftAn\.nochmal=false/.test(roh));
 pruef('Der Zeitbonus geht in die Dauer',/kraftAn\.zeit\)\?Math\.round\(z\.zeit\*1000\*1\.5\)/.test(roh));

 /* 2. Die vier Kraefte, in drei Sprachen und mit eigener Wirkung. */
 const kr=await pg.evaluate(()=>KRAEFTE.map(k=>({id:k.id,n:k.n.length,was:k.was.length,z:!!k.zeichen})));
 pruef('Vier Kraefte sind da',kr.length===4,kr.map(k=>k.id).join(' '));
 pruef('Jede Kraft traegt drei Namen und drei Erklaerungen',
  kr.every(k=>k.n===3&&k.was===3&&k.z));
 const ids=kr.map(k=>k.id);
 pruef('Die Kraefte sind verschieden',new Set(ids).size===4,ids.join(' '));

 /* 3. Der Vorrat im Profil: hinauf und hinunter, nie unter null. */
 const vorrat=await pg.evaluate(async()=>{
  const p={id:'t1',name:'Test',kraefte:{}};
  const a=await kraftAendern(p,'schild',2);
  const b=await kraftAendern(p,'schild',-1);
  const c=await kraftAendern(p,'schild',-5);
  const d=kraftZahl(p,'muenzregen');
  const e=await kraftAendern(p,'gibtsnicht',3);
  return {a,b,c,d,e};});
 pruef('Zwei dazu ergibt zwei',vorrat.a===2,vorrat.a);
 pruef('Eine weg ergibt eine',vorrat.b===1,vorrat.b);
 pruef('Unter null geht es nicht',vorrat.c===0,vorrat.c);
 pruef('Eine unbekannte Kraft bleibt ohne Vorrat',vorrat.d===0&&vorrat.e===0,vorrat.d+'/'+vorrat.e);

 /* 4. Die Kalenderwoche nach ISO 8601, an bekannten Daten geprueft. */
 const wochen=await pg.evaluate(()=>({
  a:isoWoche(new Date(2026,0,1)),    /* Donnerstag, Woche 1 */
  b:isoWoche(new Date(2026,11,2)),
  c:isoWoche(new Date(2027,0,4)),    /* Montag, Woche 1 */
  d:isoWoche(new Date(2026,11,31))}));
 pruef('Der 1.1.2026 liegt in Woche 1',wochen.a===1,wochen.a);
 pruef('Der 4.1.2027 liegt in Woche 1',wochen.c===1,wochen.c);
 pruef('Der 2.12.2026 liegt in Woche 49',wochen.b===49,wochen.b);
 pruef('Der 31.12.2026 liegt in Woche 53',wochen.d===53,wochen.d);

 /* Das Spiel der Woche bleibt die Woche hindurch dasselbe und wechselt
    am Montag. */
 const woche=await pg.evaluate(()=>{
  const id=d=>{const sp=wochenSpiel(d);return sp?sp.id:null;};
  const mo=new Date(2026,11,7),di=new Date(2026,11,8),so=new Date(2026,11,13),
        naechsterMo=new Date(2026,11,14);
  return {mo:id(mo),di:id(di),so:id(so),next:id(naechsterMo),
   verschieden:new Set([0,1,2,3,4,5,6,7].map(k=>id(new Date(2026,11,7+7*k)))).size};});
 pruef('Montag bis Sonntag dasselbe Spiel',
  woche.mo===woche.di&&woche.di===woche.so,woche.mo+'/'+woche.di+'/'+woche.so);
 pruef('Am Montag wechselt es',woche.next!==woche.mo,woche.mo+' -> '+woche.next);
 pruef('Ueber acht Wochen kommen mehrere Spiele',woche.verschieden>=4,woche.verschieden);
 pruef('Das Wochenspiel zahlt doppelt',/istWoche\?2:1/.test(roh));

 /* 5. Die Tuerchen: offen ab dem Tag, nachholbar, 24 Stueck. */
 const tueren=await pg.evaluate(()=>{
  const d5=new Date(2026,11,5),d1=new Date(2026,10,30),d25=new Date(2026,11,25);
  return {anzahl:ADVENT_TUEREN,
   heute5:adventHeute(d5),heuteNov:adventHeute(d1),heute25:adventHeute(d25),
   offen3:adventOffen(3,d5),offen5:adventOffen(5,d5),offen6:adventOffen(6,d5),
   zeitNov:adventZeit(d1),zeitDez:adventZeit(d5),zeit25:adventZeit(d25),
   kraefte:[1,2,3,4,5].map(n=>adventKraft(n).id),
   mengen:[1,6,12,18,24].map(n=>adventMenge(n)),
   spiele:new Set([1,2,3,4,5,6,7,8].map(n=>{const sp=adventSpielNach(n);return sp?sp.id:null;})).size};});
 pruef('Der Kalender hat 24 Tuerchen',tueren.anzahl===24,tueren.anzahl);
 pruef('Am 5. Dezember steht Tuerchen 5',tueren.heute5===5,tueren.heute5);
 pruef('Im November ist kein Tuerchen offen',tueren.heuteNov===0&&!tueren.zeitNov);
 pruef('Nach dem 24. ist der Kalender zu',!tueren.zeit25,tueren.heute25);
 pruef('Ein verpasstes Tuerchen bleibt nachholbar',tueren.offen3===true);
 pruef('Das Tuerchen des Tages ist offen',tueren.offen5===true);
 pruef('Das Tuerchen von morgen ist zu',tueren.offen6===false);
 pruef('Die Kraefte wechseln von Tuerchen zu Tuerchen',
  tueren.kraefte[0]!==tueren.kraefte[1]&&tueren.kraefte[0]===tueren.kraefte[4],
  tueren.kraefte.join(' '));
 pruef('Jedes sechste Tuerchen gibt zwei',
  tueren.mengen[0]===1&&tueren.mengen.slice(1).every(m=>m===2),tueren.mengen.join(' '));
 pruef('Hinter den Tuerchen stehen verschiedene Spiele',tueren.spiele>=4,tueren.spiele);

 /* 6. Ein gewonnenes Tuerchen wird je Kind und Jahr festgehalten. */
 const stand=await pg.evaluate(async()=>{
  const p={id:'t2',name:'Test',advent:{}};
  const vor=adventGeschafft(p,3);
  await adventSetz(p,3);
  const nach=adventGeschafft(p,3);
  const andere=adventGeschafft(p,4);
  return {vor,nach,andere,roh:JSON.stringify(p.advent)};});
 pruef('Vor dem Sieg ist das Tuerchen offen',stand.vor===false);
 pruef('Nach dem Sieg ist es geschafft',stand.nach===true,stand.roh);
 pruef('Die anderen Tuerchen bleiben unberuehrt',stand.andere===false);

 /* 7. Die Texte in drei Sprachen. */
 for(const k of ['wochenSpiel','wochenDoppelt','kraftTitel','kraftKeine','kraftAktiv',
                 'kraftSchildHielt','kraftNochmalWeg','adventTitel','adventUnter','adventTuer',
                 'adventZu','adventSchon','adventGewinn','adventDaneben','adventStand']){
  const da=['de','en','fr'].filter(l=>new RegExp('T\\.'+l+'\\.'+k+'=').test(roh));
  pruef('Der Text '+k+' steht in drei Sprachen',da.length===3,da.join(','));}

 /* 8. Kein Satz beginnt mit einem W-Wort ohne Frage. */
 const wworte=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Weshalb|Why|When|What|Who|Where|How|Which|Whose)\b/;
 const schlecht=[];
 for(const m of roh.matchAll(/T\.(de|en|fr)\.(wochen|kraft|advent)[A-Za-z]*="([^"]*)"/g)){
  for(const satz of m[3].split(/(?<=[.!?])\s+/)){
   const s2=satz.trim();
   if(wworte.test(s2)&&!s2.endsWith('?'))schlecht.push(m[2]+': '+s2.slice(0,40));}}
 pruef('Kein Satz beginnt mit einem W-Wort',schlecht.length===0,schlecht.join(' | '));

 await b.close();srv.close();
 const fail=aus.filter(r=>r[0]==='FAIL');
 for(const r of aus)console.log(r[0]+' '+r[1]+(r[2]?'  ['+r[2]+']':''));
 console.log(fail.length?('FAIL '+fail.length+' von '+aus.length):('bestanden: '+aus.length+' Pruefungen'));
 process.exit(fail.length?1:0);
})();
