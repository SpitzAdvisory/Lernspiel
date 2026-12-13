/* Die drei Tonquellen und ihre Reihenfolge.

   Gemessen am 13.12.2026: 312 von 1740 Einträgen des Wortschatzes haben
   keine vorgenerierte Aufnahme, je nach Unité 2 bis 42 Prozent. Für diese
   Wörter blieb nur die Stimme des Geräts, und die schweigt auf dem iPad
   oft - «Hör zu und schreibe, was du hörst» funktionierte darum nur
   manchmal.

   Geprüft wird die Kette: vorgenerierte Aufnahme, dann der Vermittler mit
   derselben Stimme und einer Ablage im Gerät, zuletzt die Gerätestimme.
   Dazu die beiden Fallen, die den Ton bisher verschluckt haben: eine
   fehlende Datei, die sich nur über das error-Ereignis meldet, und die
   leere Stimmenliste beim ersten Aufruf von speechSynthesis. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/tontest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
/* Eine echte, winzige MP3-Datei, damit der Abspieler etwas zu laden hat. */
const MP3=Buffer.from(
 '//tQxAADB8AhSmxhIIEVCSiJrDCQBTcu3UrAIwUdkRgQbFAZC1CQEwTJ9mjRvBA4UOLD8nKVOWfh+UlK3z/177OXrfOdKl7pyn3Xf//WreyTRUoAWgBgkOAGbZHBgG1OF6zM82DWbZaUmMBptgQhGjsyYqc9ae9XFz280948NMBWInljyzsNRFLPWdnZGWrddDsjK1unuSrVN9jJsK8KuQtQCtMBjCEtImISdNKJOopIpBFpNSMbIHCSRpRR5iakjTiyzLhchUUBwCgyKiweBv/7UsQbg8isVNJsPSDBGwkpyawwkAQMAnmJMADtgPRGLL0I0EUPgfgCEGbhOEEGBgYBAMEAgTE1KSoYBgZ4RgoDRLNk1gYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgY=','base64');
const srv=http.createServer((q,s)=>{
 const p=decodeURIComponent(q.url).split('?')[0];
 if(/^\/audio\/.*\.mp3$/.test(p)){
  /* Nur «avec» hat eine Aufnahme; alles andere fehlt, wie im Ernstfall. */
  if(p.indexOf('/da.mp3')>=0){s.writeHead(200,{'Content-Type':'audio/mpeg'});return s.end(MP3);}
  s.writeHead(404);return s.end();}
 const f=path.join(D,p==='/'?'app.html':p);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));

 /* Der Vermittler wird abgefangen: er darf im Test kein Guthaben kosten. */
 await pg.route('**/tts',r=>r.fulfill({status:200,contentType:'audio/mpeg',body:MP3}));

 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof sag==='function'&&typeof tonBesorgen==='function');

 /* Alle Beobachter einbauen: die Stimme des Geräts, die Abrufe und der
    Abspieler. Der Abspieler meldet jeden src und spielt nichts wirklich. */
 await pg.evaluate(()=>{
  window.__ton={gesprochen:[],geholt:[],gespielt:[]};
  /* Die Stimmenliste ist zuerst leer und kommt später nach - genau die
     Lage, in der Safari die erste Äusserung verschluckt. */
  let stimmen=[];
  const horcher={};
  const stimme={
   cancel(){},speaking:false,
   getVoices(){return stimmen;},
   speak(u){window.__ton.gesprochen.push(String(u.text)+'|'+u.lang+'|'+((u.voice&&u.voice.name)||'-'));},
   addEventListener(n,f){(horcher[n]=horcher[n]||[]).push(f);},
   __nachliefern(){stimmen=[{name:'Thomas',lang:'fr-FR'},{name:'Anna',lang:'de-DE'}];
    (horcher.voiceschanged||[]).forEach(f=>f());}};
  Object.defineProperty(window,'speechSynthesis',{value:stimme,configurable:true,writable:true});
  window.SpeechSynthesisUtterance=function(t){this.text=t;this.lang='';this.rate=1;this.volume=1;};
  const spielen=window.HTMLMediaElement.prototype.play;
  window.HTMLMediaElement.prototype.play=function(){
   const s=String(this.src||'');
   window.__ton.gespielt.push(s.indexOf('blob:')===0?'blob':s.replace(/^https?:\/\/[^/]+/,''));
   if(s.indexOf('blob:')===0||s.indexOf('/da.mp3')>=0||s.indexOf('data:')===0){
    setTimeout(()=>{try{this.dispatchEvent(new Event('ended'));}catch(_){}},10);
    return Promise.resolve();}
   /* Eine fehlende Datei: das Versprechen bleibt offen, nur das
      error-Ereignis meldet sich. Genau so verhält sich Safari. */
   setTimeout(()=>{try{this.dispatchEvent(new Event('error'));}catch(_){}} ,10);
   return new Promise(()=>{});};
  window.__echtesSpielen=spielen;
  const holen=window.fetch;
  window.fetch=function(u,o){window.__ton.geholt.push(String(u).replace(/^https?:\/\/[^/]+/,''));
   return holen.call(this,u,o);};
  AUDFREI=true;TTSKAPUTT=false;MIKROAN=false;
 });

 const warte=ms=>pg.waitForTimeout(ms);

 /* ---------- 1 Vorhandene Aufnahme ---------- */
 await pg.evaluate(()=>{window.__ton.gespielt=[];window.__ton.gesprochen=[];
  /* audioUrl wird für diesen Fall auf die vorhandene Datei gelenkt. */
  window.__urlEcht=audioUrl;window.audioUrl=()=>'audio/fr/da.mp3';
  sag('avec','fr');});
 await warte(200);
 let r=await pg.evaluate(()=>window.__ton);
 pruef('vorhandene Aufnahme wird gespielt',r.gespielt.some(x=>x.indexOf('/da.mp3')>=0),r.gespielt.join(' '));
 pruef('vorhandene Aufnahme braucht keine Stimme',r.gesprochen.length===0,r.gesprochen.join(' '));
 pruef('vorhandene Aufnahme braucht den Vermittler nicht',
  !r.geholt.some(x=>x.indexOf('/tts')>=0),r.geholt.join(' '));

 /* ---------- 2 Fehlende Aufnahme: der Vermittler springt ein ---------- */
 await pg.evaluate(()=>{window.audioUrl=window.__urlEcht;
  window.__ton.gespielt=[];window.__ton.gesprochen=[];window.__ton.geholt=[];});
 await pg.evaluate(()=>sag('la récréation','fr'));
 await warte(600);
 r=await pg.evaluate(()=>window.__ton);
 pruef('fehlende Aufnahme geht zum Vermittler',r.geholt.some(x=>x.indexOf('/tts')>=0),r.geholt.join(' '));
 pruef('der Vermittler wird gespielt',r.gespielt.indexOf('blob')>=0,r.gespielt.join(' '));
 pruef('die Gerätestimme bleibt stumm, solange der Vermittler liefert',
  r.gesprochen.length===0,r.gesprochen.join(' '));

 /* ---------- 3 Dasselbe Wort kostet nur einmal ---------- */
 await pg.evaluate(()=>{window.__ton.geholt=[];window.__ton.gespielt=[];});
 await pg.evaluate(()=>sag('la récréation','fr'));
 await warte(500);
 r=await pg.evaluate(()=>window.__ton);
 pruef('zweiter Aufruf fragt den Vermittler nicht noch einmal',
  !r.geholt.some(x=>x.indexOf('/tts')>=0),r.geholt.join(' '));
 pruef('zweiter Aufruf spielt aus der Ablage',r.gespielt.indexOf('blob')>=0,r.gespielt.join(' '));

 /* ---------- 4 Kein Vermittler: die Gerätestimme ---------- */
 await pg.evaluate(()=>{TTSKAPUTT=true;
  window.__ton.gespielt=[];window.__ton.gesprochen=[];window.__ton.geholt=[];});
 await pg.evaluate(()=>sag('le temps','fr'));
 await warte(500);
 r=await pg.evaluate(()=>window.__ton);
 pruef('ohne Vermittler spricht das Gerät',r.gesprochen.length===1,r.gesprochen.join(' '));
 pruef('das Gerät spricht französisch',/\|fr-/.test(r.gesprochen[0]||''),r.gesprochen[0]);

 /* ---------- 5 Die Stimmenliste kommt erst nach ---------- */
 await pg.evaluate(()=>{window.__ton.gesprochen=[];ttsBrowser('bonjour','fr');});
 await warte(120);
 let n1=await pg.evaluate(()=>window.__ton.gesprochen.length);
 pruef('leere Stimmenliste: noch nichts gesagt nach 120 ms',n1===0,n1);
 await pg.evaluate(()=>speechSynthesis.__nachliefern());
 await warte(60);
 r=await pg.evaluate(()=>window.__ton);
 pruef('nachgelieferte Stimme spricht',r.gesprochen.length===1,r.gesprochen.join(' '));
 pruef('und nimmt die französische Stimme',/Thomas/.test(r.gesprochen[0]||''),r.gesprochen[0]);
 await warte(400);
 n1=await pg.evaluate(()=>window.__ton.gesprochen.length);
 pruef('und sagt es nur einmal',n1===1,n1);

 /* ---------- 6 Ohne Nachlieferung spricht sie trotzdem ---------- */
 await pg.evaluate(()=>{window.__ton.gesprochen=[];ttsBrowser('merci','fr');});
 await warte(500);
 r=await pg.evaluate(()=>window.__ton);
 pruef('ohne Nachlieferung spricht sie nach der Frist',r.gesprochen.length===1,r.gesprochen.join(' '));

 /* ---------- 7 Während der Aufnahme schweigt die App ---------- */
 await pg.evaluate(()=>{MIKROAN=true;window.__ton.gesprochen=[];window.__ton.gespielt=[];
  sag('avec','fr');MIKROAN=false;});
 await warte(200);
 r=await pg.evaluate(()=>window.__ton);
 pruef('bei offenem Mikrofon kommt kein Ton',
  r.gesprochen.length===0&&r.gespielt.length===0,r.gesprochen.join(' ')+' / '+r.gespielt.join(' '));

 /* ---------- 8 Nach der Antwort wird die Vokabel gehört ---------- */
 await pg.evaluate(()=>{TTSKAPUTT=false;MIKROAN=false;
  window.__ton.gespielt=[];window.__ton.gesprochen=[];window.__ton.geholt=[];
  nachhoeren({type:'input',fr:true,answer:'la cloche',sprich:'la cloche'});});
 await warte(900);
 r=await pg.evaluate(()=>window.__ton);
 pruef('nach der Antwort wird das Wort gespielt',
  r.gespielt.length>=1,r.gespielt.join(' '));

 /* Auch dort, wo die Frage deutsch war und kein Lautsprecher stand. */
 await pg.evaluate(()=>{window.__ton.gespielt=[];
  nachhoeren({type:'single',sprich:'la récréation'});});
 await warte(900);
 r=await pg.evaluate(()=>window.__ton);
 pruef('auch die Auswahlaufgabe ohne Lautsprecher wird gehört',
  r.gespielt.length>=1,r.gespielt.join(' '));

 /* Die Tafel: fünf Wörter nacheinander, keines verschluckt. */
 await pg.evaluate(()=>{window.__ton.gespielt=[];
  nachhoeren({type:'tafel',teile:[{fr:'un'},{fr:'deux'},{fr:'trois'},{fr:'quatre'},{fr:'cinq'}]});});
 await warte(3000);
 r=await pg.evaluate(()=>window.__ton);
 pruef('die Tafel spielt alle fünf Wörter',r.gespielt.length>=5,r.gespielt.length);

 /* Eine Rechenaufgabe hat nichts vorzusprechen. */
 await pg.evaluate(()=>{window.__ton.gespielt=[];window.__ton.gesprochen=[];
  nachhoeren({type:'num',answer:42});});
 await warte(700);
 r=await pg.evaluate(()=>window.__ton);
 pruef('ohne Vokabel bleibt es still',
  r.gespielt.length===0&&r.gesprochen.length===0,r.gespielt.join(' '));

 /* Bei offenem Mikrofon schweigt auch das Nachhören. */
 await pg.evaluate(()=>{MIKROAN=true;window.__ton.gespielt=[];window.__ton.gesprochen=[];
  nachhoeren({type:'input',fr:true,answer:'merci',sprich:'merci'});});
 await warte(700);
 r=await pg.evaluate(()=>window.__ton);
 pruef('bei offenem Mikrofon kein Nachhören',
  r.gespielt.length===0&&r.gesprochen.length===0,r.gespielt.join(' '));
 await pg.evaluate(()=>{MIKROAN=false;});

 /* ---------- 9 Der Wortschatz: wie viele Wörter ohne Aufnahme ---------- */
/* Am 13.12.2026 sind die fehlenden Aufnahmen erzeugt worden. Seither
   gilt: jeder Eintrag des Wortschatzes hat in allen drei Sprachen eine
   Datei. Die Muttersprachseite spricht bei mehreren Bedeutungen nur die
   erste, darum zählt auch die mit. */
 const vocPfad=path.join(__dirname,'..','vocabulaire.json');
 if(fs.existsSync(vocPfad)){
  const v=JSON.parse(fs.readFileSync(vocPfad,'utf8'));
  for(const [spr,k] of [['fr',0],['de',1],['en',2]]){
   const texte=new Set();
   for(const t of v)for(const w of t[5]){
    const roh=String(w[k]||'').trim();
    if(!roh)continue;
    texte.add(roh);
    const erst=roh.split(';')[0].trim();
    if(erst)texte.add(erst);}
   const liste=[...texte];
   const hash=await pg.evaluate(ws=>ws.map(w=>fnv1a(w)),liste);
   const ordner=path.join(__dirname,'..','audio',spr);
   const fehlt=hash.map((h,i)=>[h,liste[i]])
    .filter(([h])=>!fs.existsSync(path.join(ordner,h+'.mp3')));
   pruef('Wortschatz '+spr+': jeder Eintrag hat eine Aufnahme',
    fehlt.length===0,fehlt.length?(fehlt.length+' fehlen, z. B. '+fehlt.slice(0,3).map(x=>x[1]).join(' | ')):liste.length+' Einträge');
  }
 }

 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
