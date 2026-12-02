/* Chlaussack und Christbaum.

   Beide Spiele sind neu und beide haben eine Falle, die sich nur
   messen laesst, nicht ansehen: beim Chlaussack muss genau ein Stiefel
   zur Gabe passen - wuenschten sich zwei dasselbe, verlöre das Kind
   ein Herz fuer eine richtige Wahl. Beim Christbaum muessen die Kugeln
   weit genug auseinanderliegen, sonst ist die Reihenfolge geraten und
   nicht gesehen. Dazu das Fenster im Jahr: beide ruhen im Sommer. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest-weihnacht';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
fs.copyFileSync(path.join(W,'anlaesse.json'),path.join(D,'anlaesse.json'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{
  const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
  let inhalt;try{inhalt=fs.readFileSync(f);}catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}catch(e){try{r.writeHead(500);}catch(_){}r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForFunction(()=>typeof SPIELE!=='undefined'&&SPIELE.some(s=>s.id==='chlaus'));

 const r=await pg.evaluate(async()=>{
  const o={chlaus:[],baum:[],fehler:[]};
  await anlaesseLaden();
  const warte=ms=>new Promise(r=>setTimeout(r,ms));
  for(let st=1;st<=5;st++){
   for(const id of ['chlaus','christbaum']){
    const sp=SPIELE.find(s=>s.id===id);
    const platz=document.createElement('div');
    platz.style.cssText='width:390px';document.body.appendChild(platz);
    let F=null;
    try{F=sp.bau(platz,{stufe:st,fertig:()=>{}});}
    catch(e){o.fehler.push(id+' St'+st+': '+e.message);platz.remove();continue;}
    await warte(120);
    const z=F.zustand();
    if(id==='chlaus')o.chlaus.push({st,eindeutig:z.eindeutig,gesucht:z.gesucht,
      stiefel:z.stiefel.length,herz:z.herz,ziel:z.ziel});
    else o.baum.push({st,offen:z.offen.length,ziel:z.ziel,
      mindestAbstand:Math.min.apply(null,z.abstaende),herz:z.herz});
    F.ende();platz.remove();}}
  /* Geburtstag und Reise: dieselbe Pruefung fuer die beiden neuen
     Spiele, die nicht am Datum haengen. */
  for(const st of [1,3,5]){
   for(const id of ['ballone','safari']){
    const sp=SPIELE.find(s=>s.id===id);
    const platz=document.createElement('div');
    platz.style.cssText='width:390px';document.body.appendChild(platz);
    let F=null;
    try{F=sp.bau(platz,{stufe:st,fertig:()=>{}});}
    catch(e){o.fehler.push(id+' St'+st+': '+e.message);platz.remove();continue;}
    await warte(80);
    const z=F.zustand();
    if(id==='ballone')o.ballone=(o.ballone||[]).concat([{st,loesbar:z.loesbar,soll:z.soll,herz:z.herz}]);
    else o.safari=(o.safari||[]).concat([{st,eindeutig:z.eindeutig,gesuchtDa:z.gesuchtDa,
      tiere:z.tiere.length,gesucht:z.gesucht}]);
    F.ende();platz.remove();}}

  /* Die Fenster im Jahr */
  const d=s=>new Date(s+'T12:00:00');
  const an=(id,tag)=>{const sp=SPIELE.find(s=>s.id===id);return anlassAktiv(sp.anlass,d(tag));};
  o.gebAnlass=(()=>{const sp=SPIELE.find(s=>s.id==='ballone');
   return anlassAktiv(sp.anlass,d('2027-03-18'))===true&&anlassAktiv(sp.anlass,d('2027-03-19'))===false;})();
  o.reiseAnlass=(()=>{const sp=SPIELE.find(s=>s.id==='safari');
   const vorher=ANLAESSE.reise;
   ANLAESSE.reise={ort:'za',von:'2026-11-20',bis:'2026-12-10'};
   const drin=anlassAktiv(sp.anlass,d('2026-11-29'))===true;
   const daneben=anlassAktiv(sp.anlass,d('2026-12-20'))===false;
   ANLAESSE.reise={ort:'fr',von:'2026-11-20',bis:'2026-12-10'};
   const falscherOrt=anlassAktiv(sp.anlass,d('2026-11-29'))===false;
   ANLAESSE.reise=vorher;
   const ohne=anlassAktiv(sp.anlass,d('2026-11-29'))===false;
   return drin&&daneben&&falscherOrt&&ohne;})();
  o.fenster={chlausDez:an('chlaus','2026-12-05'),chlausJuli:an('chlaus','2026-07-05'),
             baumDez:an('christbaum','2026-12-20'),baumJuli:an('christbaum','2026-07-20'),
             baumNachNeujahr:an('christbaum','2027-01-10')};
  return o;});

 pruef('Beide Spiele bauen auf allen fünf Stufen',r.fehler.length===0,r.fehler.slice(0,3).join(' | '));
 pruef('Kein Stiefel wünscht sich dasselbe wie ein anderer',
  r.chlaus.every(x=>x.eindeutig),JSON.stringify(r.chlaus.filter(x=>!x.eindeutig)));
 pruef('Genau ein Stiefel passt zur Gabe',
  r.chlaus.every(x=>x.gesucht===1),r.chlaus.map(x=>x.gesucht).join(','));
 pruef('Ab Stufe 3 stehen vier Stiefel',
  r.chlaus.filter(x=>x.st>=3).every(x=>x.stiefel===4)&&
  r.chlaus.filter(x=>x.st<3).every(x=>x.stiefel===3),
  r.chlaus.map(x=>x.st+':'+x.stiefel).join(' '));
 pruef('Das Ziel wächst mit der Stufe',
  r.chlaus.slice(1).every((x,i)=>x.ziel>r.chlaus[i].ziel),r.chlaus.map(x=>x.ziel).join(','));
 pruef('Am Baum hängen so viele Kugeln wie das Ziel verlangt',
  r.baum.every(x=>x.offen===x.ziel),r.baum.map(x=>x.offen+'/'+x.ziel).join(' '));
 pruef('Die Kugeln liegen mindestens vier Punkte auseinander',
  r.baum.every(x=>x.mindestAbstand>=4),r.baum.map(x=>x.mindestAbstand).join(','));
 pruef('Beide beginnen mit drei Herzen',
  r.chlaus.every(x=>x.herz===3)&&r.baum.every(x=>x.herz===3));
 pruef('Der Chlaussack steht im Dezember und ruht im Juli',
  r.fenster.chlausDez===true&&r.fenster.chlausJuli===false,JSON.stringify(r.fenster));
 pruef('Der Christbaum steht im Dezember, ruht im Juli und nach Neujahr',
  r.fenster.baumDez===true&&r.fenster.baumJuli===false&&r.fenster.baumNachNeujahr===false);
 pruef('Die Ballone gehen immer auf',
  (r.ballone||[]).every(x=>x.loesbar&&x.soll>0),JSON.stringify((r.ballone||[]).filter(x=>!x.loesbar)));
 pruef('Auf der Safari steht jedes Tier einmal',
  (r.safari||[]).every(x=>x.eindeutig),JSON.stringify((r.safari||[]).filter(x=>!x.eindeutig)));
 pruef('Das gesuchte Tier ist genau einmal da',
  (r.safari||[]).every(x=>x.gesuchtDa===1),(r.safari||[]).map(x=>x.gesuchtDa).join(','));
 pruef('Die Tierzahl wächst mit der Stufe',
  (r.safari||[]).map(x=>x.tiere).join(',')==='3,5,8',(r.safari||[]).map(x=>x.st+':'+x.tiere).join(' '));
 pruef('Die Ballone kommen nur am Geburtstag',r.gebAnlass);
 pruef('Die Safari kommt nur auf der Reise nach Südafrika',r.reiseAnlass);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
