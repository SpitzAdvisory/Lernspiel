/* Bei den Sprachen haengt die Handschrift an der Erkennung: ohne
   Vermittler und ohne Schluessel bliebe das Blatt eine Flaeche ohne
   Rueckmeldung, und keine Aufgabe darf dann verlangen, von Hand zu
   schreiben. Seit dem 13.12.2026 haelt der Vermittler den Schluessel,
   und seine Vorgabe gilt auf jedem Geraet; geprueft werden darum beide
   Zustaende. Beim Rechnen steht das Blatt unabhaengig davon. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/sprachentest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:1000,height:900}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof renderQuestion==='function');
 const r=await pg.evaluate(async()=>{
  const aus=[];const pruef=(n,b,x)=>aus.push([b?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
  S.penForce=true;
  const machRun=(spiel)=>({id:'t',players:[TEST_PLAYER],game:spiel,mode:'learn',diff:'medium',
   adaptive:false,started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],
   best:[0],lives:3,level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,
   target:99,retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity});
  const pruefSpiel=(spiel,blattErwartet)=>{
   let hand=0, mitBlatt=0, n=0;
   const ids=spiel.gen&&spiel.gen.topics?spiel.gen.topics:gameUnits(spiel);
   for(const id of ids){
    const tp=mtopic(id);if(!tp||typeof tp.g!=='function')continue;
    for(let k=0;k<14;k++){
     let it;try{it=genItem(tp,1+(k%3),spiel.gen);}catch(_){continue;}
     if(!it||!it.type)continue;n++;
     if(it.type==='handwrite')hand++;
     const R=machRun(spiel);S.run=R;
     const Q=prepare(it,'medium');Q.t0=performance.now();R.cur=Q;
     try{renderQuestion(R,Q);}catch(_){continue;}
     if(document.querySelector('.padbox'))mitBlatt++;
    }}
   return {n,hand,mitBlatt};};
  /* Zuerst ohne Erkennung: der Vermittler wird fuer dieses Geraet
     abgeschaltet. */
  await IDB.del('kv','apiKey').catch(()=>{});
  await IDB.set('kv','proxyUrl','aus');
  await schriftPruefen();
  pruef('Ohne Vermittler ist die Erkennung aus',SCHRIFTOK===false,String(SCHRIFTOK));
  for(const [spiel,blatt] of [[FRV_GAME,false],[FRG_GAME,false],[IT_GAME,false],[MATH_GAME,true]]){
   if(!spiel)continue;
   const z=pruefSpiel(spiel,blatt);
   pruef(spiel.id+': keine Schreibaufgaben von Hand', blatt?true:z.hand===0, z.hand+' von '+z.n);
   if(blatt) pruef(spiel.id+': Blatt weiterhin da', z.mitBlatt>0, z.mitBlatt+' von '+z.n);
   else      pruef(spiel.id+': kein Blatt', z.mitBlatt===0, z.mitBlatt+' von '+z.n);
  }
  /* Danach mit der Vorgabe des Vermittlers: die Handschrift steht in
     den Sprachen offen, das Blatt gehoert dazu. */
  await IDB.del('kv','proxyUrl').catch(()=>{});
  await schriftPruefen();
  pruef('Mit dem Vermittler steht die Erkennung bereit',SCHRIFTOK===true,String(SCHRIFTOK));
  const mit=pruefSpiel(FRV_GAME,false);
  pruef('fr-vocab: von Hand geschrieben wird jetzt',mit.hand>0,mit.hand+' von '+mit.n);
  pruef('fr-vocab: das Blatt steht dazu',mit.mitBlatt>0,mit.mitBlatt+' von '+mit.n);
  const grammatik=pruefSpiel(FRG_GAME,false);
  pruef('fr-gram: die Grammatik bleibt grösstenteils getippt',
    grammatik.hand/Math.max(1,grammatik.n)<0.1,grammatik.hand+' von '+grammatik.n);
  /* Ohne Stift am Gerät bleibt alles getippt, auch mit Erkennung: auf
     dem Telefon soll keine Aufgabe einen Stift verlangen. */
  stiftGeraetSet('nein');
  const ohneStift=pruefSpiel(FRV_GAME,false);
  pruef('Ohne Stift am Gerät wird nichts von Hand geschrieben',
    ohneStift.hand===0,ohneStift.hand+' von '+ohneStift.n);
  stiftGeraetSet('auto');
  pruef('Versionsangabe vorhanden',typeof APPVER==='string'&&/^V\d+$/.test(APPVER),APPVER);
  return aus;});
 let f=0;
 r.forEach(x=>{if(x[0]==='FAIL')f++;console.log('  '+x[0]+'  '+x[1]+(x[2]?'   '+x[2]:''));});
 if(perr.length){f++;console.log('  Seitenfehler: '+perr.slice(0,3).join(' | '));}
 await b.close();srv.close();
 console.log('\n'+(f?('FEHLER: '+f):'alles gut'));
 process.exit(f?1:0);
})().catch(e=>{console.error(e.message);srv.close();process.exit(1);});
