/* Apostrophe: getippt und gespeichert muessen zusammenfinden.

   Johannes tippte auf dem iPad «That's rubbish!». iOS ersetzt dabei den
   geraden Apostroph durch den typografischen. Gespeichert steht die
   Antwort mit dem geraden Zeichen, auf dem Schirm sehen beide gleich
   aus, und der Vergleich zaehlte die richtige Antwort als falsch.
   Geprueft wird hier der Vergleich selbst, in beide Richtungen und in
   allen drei Sprachen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/apotest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof normApo==='function');

 const r=await pg.evaluate(()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  const gerade="'", krumm='’';
  p('normApo bringt den typografischen Apostroph auf den geraden',
    normApo('That’s rubbish!')==="That's rubbish!", normApo('That’s rubbish!'));
  p('normApo lässt den geraden stehen',
    normApo("That's rubbish!")==="That's rubbish!");
  for(const z of ['‘','’','ʼ','´','`',"'"])
   if(normApo('d'+z+'accord')!=="d'accord")
    p('normApo deckt U+'+z.charCodeAt(0).toString(16)+' ab',false,normApo('d'+z+'accord'));
  p('normApo deckt alle gebräuchlichen Formen ab',
    ['‘','’','ʼ','´','`',"'"].every(z=>normApo('d'+z+'a')==="d'a"));
  p('normApo rührt andere Zeichen nicht an',
    normApo('Grüezi, wohl? «so»')==='Grüezi, wohl? «so»');
  p('normFr gleicht weiterhin an',normFr("j'ai")===normFr('j’ai'));
  return a;
 });
 for(const [ok,n,x] of r)pruef(n,ok,x);

 /* Der Vergleich im Spiel, an einer echten Eingabeaufgabe. */
 for(const [name,gespeichert,getippt,erwartet] of [
   ['Englisch, typografisch getippt', "That's rubbish!", 'That’s rubbish!', true],
   ['Englisch, gerade getippt',       'That’s rubbish!', "That's rubbish!", true],
   ['Deutsch, Apostroph im Wort',     "Wie geht's?", 'Wie geht’s?', true],
   ['Punkt am Ende bleibt egal',      "That's rubbish!", 'That’s rubbish', true],
   ['Falsche Antwort bleibt falsch',  "That's rubbish!", 'That’s rubbisch!', false],
   ['Anderes Wort bleibt falsch',     "That's rubbish!", 'That’s nonsense!', false]]){
  const ok=await pg.evaluate(([a,v])=>{
   const vk=ohneSchlusszeichen(v), va=normApo(v), vka=normApo(vk);
   return [a].some(x=>normApo(String(x).trim())===va||normApo(ohneSchlusszeichen(String(x)).trim())===vka);
  },[gespeichert,getippt]);
  pruef(name,ok===erwartet,'erwartet '+erwartet+', erhalten '+ok);
 }
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
