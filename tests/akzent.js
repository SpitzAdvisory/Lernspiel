/* Der Akzent auf zwei Wegen.

   Ein Dach kommt auf zwei Arten in das Feld. Die Tastatur der App setzt
   das fertige Zeichen «ê» (ein Zeichen, U+00EA). Die Tastatur von iOS
   und die Tottaste eines Rechners setzen beim langen Druecken dagegen
   «e» und darauf ein verbindendes Dach (zwei Zeichen, U+0065 U+0302).
   Auf dem Schirm sehen beide gleich aus, als Zeichenketten sind sie
   verschieden. Johannes meldete am 19.12.2026: «Es liest das Dach
   nicht» - er hatte «être» richtig geschrieben und ein Kreuz bekommen.

   Geprueft wird, dass jeder Vergleich beide Schreibweisen als dasselbe
   Wort nimmt, und dass dabei keine falsche Antwort richtig wird. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext()).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof normApo==='function'&&typeof akzentGleich==='function');

 const r=await pg.evaluate(()=>{
  /* Die zerlegte Form: Grundbuchstabe plus verbindendes Zeichen. */
  const z={
   'être':'e\u0302tre','forêt':'fore\u0302t','hôpital':'ho\u0302pital',
   'août':'aou\u0302t','tête':'te\u0302te','île':'i\u0302le','goût':'gou\u0302t',
   'bâtiment':'ba\u0302timent','fenêtre':'fene\u0302tre',
   /* Auch die anderen Akzente und das Trema kommen zerlegt vor. */
   'café':'cafe\u0301','très':'tre\u0300s','Noël':'Noe\u0308l','où':'ou\u0300'};
  const out={normApo:[],akzentGleich:[],normFr:[],schrift:[],fehler:[],wortFolge:[]};
  for(const fertig in z){
   const zerlegt=z[fertig];
   /* Die beiden sind als Zeichenkette wirklich verschieden - sonst
      prueft dieser Test nichts. */
   if(zerlegt===fertig)out.normApo.push(fertig+': nicht zerlegt');
   if(normApo(zerlegt)!==normApo(fertig))out.normApo.push(fertig);
   if(!akzentGleich(zerlegt,fertig))out.akzentGleich.push(fertig);
   if(normFr(zerlegt)!==normFr(fertig))out.normFr.push(fertig);
   if(!schriftGleich(zerlegt,fertig,'fr'))out.schrift.push(fertig);
   if(fehlerNorm(zerlegt)!==fehlerNorm(fertig))out.fehler.push(fertig);
   if(wortFolge(zerlegt).join('|')!==wortFolge(fertig).join('|'))out.wortFolge.push(fertig);}
  /* Ein fehlendes Dach bleibt ein Fehler: die Zusammenfuehrung darf
     keine falsche Antwort richtig machen. */
  out.ohneDach={
   normApo:normApo('etre')===normApo('être'),
   akzent:akzentGleich('etre','être'),
   normFr:normFr('foret')===normFr('forêt'),
   schrift:schriftGleich('foret','forêt','fr'),
   /* Ein anderer Akzent ist ebenso ein Fehler. */
   anderer:akzentGleich('è'+'tre','être')};
  /* Die Tastatur der App setzt die fertige Form. */
  out.tastatur=ACC.every(c=>c===c.normalize('NFC'));
  out.tastaturDach=['ê','â','î','ô','û'].every(c=>ACC.indexOf(c)>=0);
  return out;});

 pruef('normApo führt beide Schreibweisen zusammen',r.normApo.length===0,r.normApo.join(', '));
 pruef('akzentGleich führt beide Schreibweisen zusammen',r.akzentGleich.length===0,r.akzentGleich.join(', '));
 pruef('normFr führt beide Schreibweisen zusammen',r.normFr.length===0,r.normFr.join(', '));
 pruef('schriftGleich führt beide Schreibweisen zusammen',r.schrift.length===0,r.schrift.join(', '));
 pruef('fehlerNorm führt beide Schreibweisen zusammen',r.fehler.length===0,r.fehler.join(', '));
 pruef('wortFolge führt beide Schreibweisen zusammen',r.wortFolge.length===0,r.wortFolge.join(', '));
 pruef('Ein fehlendes Dach bleibt falsch',
  !r.ohneDach.normApo&&!r.ohneDach.akzent&&!r.ohneDach.normFr&&!r.ohneDach.schrift,
  JSON.stringify(r.ohneDach));
 pruef('Ein anderer Akzent bleibt falsch',r.ohneDach.anderer===false);
 pruef('Die Akzenttastatur setzt die fertige Form',r.tastatur===true);
 pruef('Die Akzenttastatur trägt alle fünf Dächer',r.tastaturDach===true);

 /* Der Weg, den ein Kind wirklich geht: tippen und pruefen lassen. */
 const feld=await pg.evaluate(()=>{
  const it={type:'input',q:'être',answer:'être',accept:['être'],fr:true};
  const pruefeEins=(eingabe)=>{
   const v=String(eingabe).trim();
   const va=normApo(v), vk=ohneSchlusszeichen(v), vka=normApo(vk).trim();
   return [it.answer].concat(it.accept||[]).some(a=>
    normApo(String(a).trim())===va
    ||normApo(ohneSchlusszeichen(String(a)).trim())===vka
    ||(it.fr&&normFr(a)===normFr(v))
    ||(it.fr&&normFr(ohneSchlusszeichen(a))===normFr(vk)));};
  return {zerlegt:pruefeEins('e\u0302tre'),fertig:pruefeEins('être'),
   ohne:pruefeEins('etre'),falsch:pruefeEins('etra')};});
 pruef('Die zerlegte Eingabe gilt als richtig',feld.zerlegt===true);
 pruef('Die fertige Eingabe gilt als richtig',feld.fertig===true);
 pruef('Ohne Dach gilt sie als falsch',feld.ohne===false);
 pruef('Ein anderes Wort gilt als falsch',feld.falsch===false);

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  ['+x+']':''));}
 console.log((aus.length-schlecht)+'/'+aus.length+' Prüfungen bestanden');
 process.exit(schlecht?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
