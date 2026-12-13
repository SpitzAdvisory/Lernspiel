/* Die Marke für Neues.

   Urs hat am 13.12.2026 verlangt, dass neue Stücke in der App markiert
   werden. Geprüft wird die Spur: Spielliste, Startschirm, Spielerseite
   — und dass die Marke verschwindet, sobald das Stück benutzt wurde. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/neutest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:900,height:1200}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof neuMarke==='function'&&typeof viewRunSetup==='function');

 const r=await pg.evaluate(async()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  S.lang='de';
  S.profiles=S.profiles.filter(x=>x.id!==TEST_PLAYER.id).concat([TEST_PLAYER]);
  window.saveProfiles=async()=>{};
  NEU_WEG.clear();

  /* Die Marke gilt sechs Fassungen lang. Welche Stücke das gerade sind,
     sagt die App selbst - ein fest eingetragener Name laeuft mit der
     naechsten Fassung ab und laesst die Pruefung fallen, obwohl nichts
     kaputt ist. Am 13.12.2026 traf es «tafel» aus V166, sechs Fassungen
     vor V172. */
  const jung=(NEUIGKEITEN[0].de||[]).map(x=>x.marke).filter(m=>NEU_SEIT[m]);
  const offen=(NEU_SPIEL['fr-vocab']||[]).filter(m=>neuDa(m));

  /* 1 Die Marke steht, solange das Stück ungenutzt ist. */
  p('Die neueste Fassung bringt mindestens ein Stück mit',jung.length>0,jung.join(','));
  p('Jedes davon ist markiert',jung.every(m=>neuDa(m)===true),jung.join(','));
  p('Ein unbekanntes Stück ist nicht markiert',neuDa('gibtesnicht')===false);
  p('Die Marke trägt das Wort',(neuMarke(jung[0])||{}).textContent===t('neuMarke'),
    (neuMarke(jung[0])||{}).textContent);

  /* 2 Im Startschirm steht sie am Knopf. */
  viewRunSetup(TEST_PLAYER,FRV_GAME);
  await new Promise(r=>setTimeout(r,120));
  const knopf=[...document.querySelectorAll('main .wahltabelle button')]
   .find(x=>x.textContent.indexOf(t('m_tafel'))===0);
  p('Der Tafelknopf steht da',!!knopf,knopf?knopf.textContent:'');
  p('Der Tafelknopf trägt die Marke genau dann, wenn die Tafel neu ist',
    !!(knopf&&knopf.querySelector('.neumarke'))===neuDa('tafel'),
    'Tafel neu: '+neuDa('tafel'));
  /* Markiert ist genau das, was die App als neu führt. */
  const markiert=[...document.querySelectorAll('main .wahltabelle button')]
   .filter(x=>x.querySelector('.neumarke'))
   .map(x=>x.textContent.trim().replace(t('neuMarke'),'').trim()).sort();
  const soll=[].concat(neuDa('tafel')?[t('m_tafel')]:[])
   .concat(neuDa('stiftwahl')?[t('schreibStift')]:[]).sort();
  p('Die Marken stehen am Neuen',
    JSON.stringify(markiert)===JSON.stringify(soll),
    markiert.join('|')+' statt '+soll.join('|'));

  /* 3 In der Spielliste steht sie am Spiel. */
  p('Das Wortschatzspiel ist markiert, solange eines offen ist',
    (spielNeu(FRV_GAME)!==null)===(offen.length>0),
    String(spielNeu(FRV_GAME))+' bei '+offen.join(','));
  const mathOffen=(NEU_SPIEL[MATH_GAME.id]||[]).filter(m=>neuDa(m));
  p('Das Rechnen ist markiert, solange dort etwas neu ist',
    (spielNeu(MATH_GAME)!==null)===(mathOffen.length>0),
    String(spielNeu(MATH_GAME))+' bei '+mathOffen.join(','));

  /* 4 Benutzt heisst weg. */
  if(offen.length){
   await neuBenutzt(offen[0]);
   p('Nach dem Benutzen fällt die Marke weg',neuDa(offen[0])===false,offen[0]);
   const rest=offen.slice(1).filter(m=>neuDa(m));
   p('Das Spiel bleibt markiert, solange eines offen ist',
     spielNeu(FRV_GAME)===(rest[0]||null),String(spielNeu(FRV_GAME)));
   for(const m of rest)await neuBenutzt(m);
   p('Danach ist das Spiel nicht mehr markiert',spielNeu(FRV_GAME)===null,
     String(spielNeu(FRV_GAME)));

   /* 5 Das Geraet merkt sich das. */
   const abgelegt=await IDB.get('kv','neuGesehen');
   p('Der Stand liegt auf dem Gerät',
     Array.isArray(abgelegt)&&abgelegt.indexOf(offen[0])>=0,JSON.stringify(abgelegt));
  }

  /* 6 Nach genug Fassungen ist nichts mehr neu. */
  NEU_WEG.clear();
  const probe=jung[0];
  const alt=NEU_SEIT[probe];
  NEU_SEIT[probe]='V1';
  p('Ein altes Stück trägt keine Marke',neuDa(probe)===false,probe);
  NEU_SEIT[probe]=alt;
  p('Das neue Stück wieder schon',neuDa(probe)===true,probe);
  return a;});
 for(const [ok,n,x] of r)pruef(n,ok,x);

 /* 7 Der Startschirm ohne Marke, sobald die Tafel benutzt wurde. */
 const ohne=await pg.evaluate(async()=>{
  for(const k of Object.keys(NEU_SEIT))await neuBenutzt(k);
  viewRunSetup(TEST_PLAYER,FRV_GAME);
  await new Promise(r=>setTimeout(r,120));
  return [...document.querySelectorAll('main .wahltabelle button')]
   .filter(x=>x.querySelector('.neumarke')).length;});
 pruef('Nach dem Gebrauch steht keine Marke mehr im Startschirm',ohne===0,ohne);

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
