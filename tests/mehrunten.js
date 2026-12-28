/* Der Hinweis, dass unten weitergeht.

   Auf einem schmalen Schirm endet eine Karte oft genau am unteren Rand,
   und nichts sagt, dass darunter noch ein Knopf steht. Ein Kind, das ihn
   nicht sieht, haelt die Seite fuer fertig.

   Geprueft wird dreierlei: der Pfeil erscheint, solange etwas folgt, er
   verschwindet am Ende der Seite, und ein Druck fuehrt weiter. Dazu,
   dass er auf einer kurzen Seite gar nicht erst kommt - ein Pfeil, der
   immer da ist, sagt nichts mehr. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:390,height:700}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof zeigeSeite==='function'&&typeof mehrPruefen==='function');

 const r=await pg.evaluate(async()=>{
  const ruhe=ms=>new Promise(r=>setTimeout(r,ms));
  /* Das Nachrichtenband macht jede Seite lang; fuer die Messung weg.
     Es kehrt von selbst zurueck, darum wird danach gewartet. */
  const weg=()=>{const b=document.querySelector('.band');if(b)b.remove();};
  weg();await ruhe(120);weg();
  const el=document.scrollingElement||document.documentElement;
  const knopf=()=>document.getElementById('mehr');
  const an=()=>{const e=knopf();return !!e&&e.dataset.an==='1';};

  zeigeSeite(h('main',{class:'page'},h('p',{},'kurz')));
  weg();await ruhe(250);
  const kurz={an:an(),rest:el.scrollHeight-el.scrollTop-el.clientHeight};

  zeigeSeite(h('main',{class:'page'},Array.from({length:60},(_,i)=>h('p',{},'Zeile '+i))));
  await ruhe(250);
  const langOben=an();
  const sichtbar=knopf()?getComputedStyle(knopf()).opacity:'0';
  const klickbar=knopf()?getComputedStyle(knopf()).pointerEvents:'none';

  /* Ein Druck fuehrt weiter, aber nicht an das Ende: das Kind soll
     lesen koennen, was dazwischen steht. */
  el.scrollTop=0;await ruhe(150);
  const vor=el.scrollTop;
  knopf().click();await ruhe(700);
  const nach=el.scrollTop;

  el.scrollTop=el.scrollHeight;await ruhe(250);
  const langUnten=an();
  const unsichtbar=knopf()?getComputedStyle(knopf()).opacity:'1';
  const unklickbar=knopf()?getComputedStyle(knopf()).pointerEvents:'auto';

  /* Zurueck nach oben: der Pfeil kommt wieder. */
  el.scrollTop=0;await ruhe(250);
  const wieder=an();

  /* Er sitzt vor dem Inhalt, nicht darin, und nimmt keine Breite weg. */
  const breit=document.documentElement.scrollWidth>document.documentElement.clientWidth+2;
  const ausserhalb=knopf()&&knopf().parentElement===document.body;
  return {kurz,langOben,langUnten,wieder,vor,nach,hoehe:el.clientHeight,
   sichtbar,klickbar,unsichtbar,unklickbar,breit,ausserhalb,
   ende:el.scrollHeight-el.clientHeight};});

 /* Der Pfeil sagt genau eines: unten geht es weiter. Geprueft wird
    darum der Gleichlauf mit dem, was wirklich unten liegt. */
 pruef('Auf einer kurzen Seite kommt kein Pfeil',
  r.kurz.an===(r.kurz.rest>24),'sichtbar '+r.kurz.an+', Rest '+r.kurz.rest+' px');
 pruef('Auf einer langen Seite kommt er',r.langOben===true);
 pruef('Sichtbar und anklickbar, solange er da ist',
  parseFloat(r.sichtbar)>0.5&&r.klickbar==='auto',r.sichtbar+' / '+r.klickbar);
 pruef('Ein Druck führt weiter',r.nach>r.vor+50,r.vor+' → '+r.nach);
 pruef('Ein Druck springt nicht an das Ende',r.nach<r.ende-20,r.nach+' von '+r.ende);
 pruef('Er führt etwa eine Bildschirmhöhe weit',
  Math.abs((r.nach-r.vor)-Math.round(r.hoehe*0.8))<40,(r.nach-r.vor)+' von '+Math.round(r.hoehe*0.8));
 pruef('Am Ende der Seite verschwindet er',r.langUnten===false);
 pruef('Unsichtbar ist er auch nicht anklickbar',
  parseFloat(r.unsichtbar)<0.1&&r.unklickbar==='none',r.unsichtbar+' / '+r.unklickbar);
 pruef('Weiter oben kommt er wieder',r.wieder===true);
 pruef('Er steht neben der Seite, nicht darin',r.ausserhalb===true);
 pruef('Er macht die Seite nicht breiter',r.breit===false);

 /* Ein zweiter Seitenwechsel darf keinen zweiten Pfeil erzeugen. */
 const zahl=await pg.evaluate(async()=>{
  for(let i=0;i<4;i++){
   zeigeSeite(h('main',{class:'page'},h('p',{},'Durchgang '+i)));
   await new Promise(r=>setTimeout(r,60));}
  return document.querySelectorAll('#mehr').length;});
 pruef('Nach mehreren Seiten gibt es genau einen Pfeil',zahl===1,zahl);

 /* Was Luca von sich aus anbieten kann, kommt aus der App, nicht aus
    ihm: eine erfundene Funktion oder eine erfundene Zahl waere
    schlimmer als gar kein Angebot. */
 const luca=await pg.evaluate(()=>{
  S.lang='de';
  const leer={id:'l1',name:'Neu',avatar:'🐧',geb:'2016-09-28',noten:[],pruefungen:[]};
  S.profiles=[leer];
  const neues=lucaNeues();
  const f=NEUIGKEITEN.find(x=>x.v===APPVER);
  return {neues,leerFort:lucaFortschritt(leer),
   ver:APPVER,hatEintrag:!!f,
   titelDrin:!!f&&f.de.every(x=>neues.indexOf(x.titel)>=0),
   grenze:neues.length<=LUCA_NEUES,
   /* Nichts darin stammt aus einer anderen Fassung. Geprueft wird je
      Zeile und auf den ganzen Titel: eine Teilzeichenkette genuegt
      nicht, sonst schlaegt der einwortige Titel «Schach» aus V188 bei
      jedem spaeteren Titel an, in dem das Wort vorkommt. */
   fremd:(()=>{
    const koepfe=neues.split('\n').map(z=>z.split(': ')[0].trim());
    return NEUIGKEITEN.filter(x=>x.v!==APPVER)
     .some(x=>(x.de||[]).some(y=>koepfe.includes(y.titel)));})()};});
 pruef('Die Neuigkeiten der laufenden Fassung sind da',
  luca.hatEintrag&&luca.titelDrin,luca.ver);
 pruef('Nichts aus einer anderen Fassung steht darin',luca.fremd===false);
 pruef('Der Text bleibt in der Grenze',luca.grenze,luca.neues.length);
 pruef('Ohne Daten gibt es keinen Fortschritt',luca.leerFort==='',luca.leerFort);

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  ['+x+']':''));}
 console.log((aus.length-schlecht)+'/'+aus.length+' Prüfungen bestanden');
 process.exit(schlecht?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
