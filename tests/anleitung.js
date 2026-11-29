/* Die Anleitung je Spiel.

   Ein Kind, das ein Spiel zum ersten Mal oeffnet, sieht sonst eine
   Themenliste und weiss nicht, was es erwartet. Geprueft wird, dass
   jedes eingebaute Spiel eine Anleitung hat, dass sie in allen drei
   Sprachen dasteht und dass sie in der Sprache der Oberflaeche
   erscheint - eine deutsche Anleitung unter einer franzoesischen
   Oberflaeche waere schlimmer als keine. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-anl';fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForFunction(()=>typeof ANLEITUNG!=='undefined');

 const r=await pg.evaluate(()=>{
  const spiele=[MATH_GAME,LM1_GAME,LM2_GAME,LM3_GAME,DEP_GAME,DE_GAME,OW_GAME,GEO_GAME,
   FRV_GAME,FRG_GAME,PRU_GAME,SPR_GAME,IT_GAME,CN3_GAME,CN4_GAME,DD7_GAME,DD8_GAME,DD9_GAME];
  const o={anzahl:spiele.length,ohne:[],kurz:[],sprachen:[],fremd:[]};
  for(const g of spiele){
   const a=ANLEITUNG[g.id];
   if(!a){o.ohne.push(g.id);continue;}
   if(a.length!==3)o.sprachen.push(g.id+': '+a.length);
   a.forEach((x,i)=>{if(!x||x.length<40)o.kurz.push(g.id+' ['+i+']');});}
  /* Die Sprache der Oberflaeche entscheidet. */
  const probe={};
  for(const L of ['de','en','fr']){S.lang=L;probe[L]=anleitungVon(FRV_GAME);}
  S.lang='de';
  o.probe=probe;
  o.verschieden=new Set(Object.values(probe)).size===3;
  /* Eine deutsche Anleitung unter englischer Oberflaeche faellt auf. */
  if(/Wortschatz|Lautsprecher/.test(probe.en))o.fremd.push('en');
  if(/Wortschatz|Lautsprecher/.test(probe.fr))o.fremd.push('fr');
  /* Ein Spiel ohne Eintrag bekommt keinen leeren Kasten. */
  o.unbekannt=anleitungVon({id:'gibtsnicht'})===null;
  return o;});

 pruef('Jedes eingebaute Spiel hat eine Anleitung',r.ohne.length===0,r.ohne.join(' '));
 pruef('Jede steht in drei Sprachen',r.sprachen.length===0,r.sprachen.join(' '));
 pruef('Keine ist ein Stummel',r.kurz.length===0,r.kurz.join(' '));
 pruef('Die Sprache der Oberfläche entscheidet',r.verschieden,JSON.stringify(r.probe).slice(0,160));
 pruef('Keine deutsche Anleitung unter fremder Oberfläche',r.fremd.length===0,r.fremd.join(' '));
 pruef('Ohne Eintrag kein leerer Kasten',r.unbekannt);
 pruef('Achtzehn Spiele geprüft',r.anzahl===18,r.anzahl);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
