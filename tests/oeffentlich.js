/* Die oeffentliche Ausgabe — ohne den Wortschatz des Lehrmittelverlags.

   Das Repository liegt offen auf GitHub Pages. Der dis-donc-Wortschatz
   ist die Zusammenstellung des Verlags und gehoert darum nicht dorthin;
   die Spielkopie in der Dropbox traegt ihn weiterhin. Geprueft wird die
   geschnittene Ausgabe, nicht der Meister: sie muss ohne Fehler laden,
   darf keinen dieser Eintraege mehr fuehren, und alles Uebrige - das
   franzoesische Wortschatzspiel mit den eigenen Themen, die Grammatik
   der drei Baende - muss stehen bleiben. Ein Schnitt, der die App
   zerlegt, faellt sonst erst den Kindern auf. */
const fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-oeff';
fs.mkdirSync(D,{recursive:true});
const meister=path.join(__dirname,'..','index.html');
const ziel=path.join(D,'app.html');
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 /* In diesem Repository liegt bereits die geschnittene Ausgabe. Ohne
    Marken gibt es nichts zu schneiden und nichts zu pruefen. */
 if(!fs.readFileSync(meister,'utf8').includes('/*VOC-ANFANG')){
  console.log('uebersprungen: diese Ausgabe ist bereits geschnitten');
  process.exit(0);}
 let gebaut=true;
 try{cp.execFileSync('python3',[path.join(__dirname,'..','tools','oeffentlich.py'),meister,ziel],{stdio:'pipe'});}
 catch(e){gebaut=false;pruef('Schnitt laeuft durch',false,String(e.stderr||e).slice(0,200));}
 if(!gebaut){fertig();return;}
 pruef('Schnitt laeuft durch',true);

 const roh=fs.readFileSync(meister,'utf8'), neu=fs.readFileSync(ziel,'utf8');
 pruef('Meister traegt den Wortschatz',/const DDV=\[/.test(roh));
 pruef('Ausgabe traegt ihn nicht',!/const DDV=\[/.test(neu));
 pruef('Ausgabe ist kleiner',neu.length<roh.length,(roh.length-neu.length)+' Zeichen weniger');
 const v=s=>(s.match(/APPVER='([^']*)'/)||[])[1];
 pruef('gleiche Version',v(roh)===v(neu),v(roh)+' / '+v(neu));

 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={};
  o.ddv=(typeof DDV!=='undefined');
  o.themen=FRTOPICS.map(x=>x.id);
  o.ddThemen=o.themen.filter(id=>/^dd[789]-\d/.test(id));
  o.frv=FRTOPICS.length;
  /* Die Spiele stehen als oberste const im Skript, nicht an window. */
  o.spiele=[FRV_GAME,FRG_GAME,DD7_GAME,DD8_GAME,DD9_GAME,MATH_GAME,GEO_GAME].map(g=>g&&g.id);
  /* Eine Aufgabe aus dem franzoesischen Wortschatzspiel muss noch kommen. */
  try{const tp=FRTOPICS[0];o.aufgabe=!!tp.g(1);}catch(e){o.aufgabe=String(e).slice(0,100);}
  o.dd9Themen=DD9.length;
  return o;});

 pruef('DDV ist fort',r.ddv===false);
 pruef('keine dis-donc-Wortschatzthemen',r.ddThemen.length===0,r.ddThemen.slice(0,5).join(' '));
 pruef('eigene Wortschatzthemen bleiben',r.frv===10,r.frv+' von 10 Themen');
 pruef('eine Aufgabe laesst sich bauen',r.aufgabe===true,r.aufgabe);
 for(const id of ['fr-vocab','fr-gram','disdonc-7','disdonc-8','disdonc-9','math-lp21','geo-kongruenz'])
  pruef('Spiel '+id+' bleibt',r.spiele.includes(id),r.spiele.join(' '));
 pruef('Grammatik von Band 9 bleibt',r.dd9Themen>=3,r.dd9Themen+' Themen');
 pruef('keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));

 await b.close();srv.close();
 fertig();

 function fertig(){
  let schlecht=0;
  for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
  console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
  process.exit(schlecht?1:0);}
})();
