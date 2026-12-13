/* Die Münzkasse.

   Die Goldmünzen hatten kein Ziel; jetzt kaufen sie Taschengeld. Tausend
   Münzen sind ein Franken, und die Woche ist nach dem Alter gedeckelt:
   ein Franken je Lebensjahr. Johannes zwölf, Valentin zehn, Felix sieben.
   Ariana hat keinen Geburtstag im Profil und darum keine Kasse — so
   verlangt es Urs, ohne dass ein eigener Schalter nötig wäre.

   Ausgezahlt wird nie von selbst: das Kind stellt den Antrag, ein
   Elternteil bestätigt ihn in der Verwaltung.

   Geprüft wird auch der Verdienst: Münzen kommen nicht mehr nur aus den
   Minispielen, sonst zahlte das Taschengeld die Geschicklichkeit aus. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/kassetest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:430,height:900}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof kasseStand==='function'&&typeof viewKasse==='function');

 const r=await pg.evaluate(async()=>{
  const A={};S.lang='de';
  const jahre=n=>{const d=new Date();d.setFullYear(d.getFullYear()-n);d.setDate(d.getDate()-1);
   return d.toISOString().slice(0,10);};
  const felix={id:'k-felix',name:'Felix',avatar:'🐢',geb:jahre(7)};
  const valentin={id:'k-valentin',name:'Valentin',avatar:'🚀',geb:jahre(10)};
  const johannes={id:'k-johannes',name:'Johannes',avatar:'🐧',geb:jahre(12)};
  const ariana={id:'k-ariana',name:'Ariana',avatar:'🐬'};
  S.profiles=S.profiles.filter(x=>String(x.id).indexOf('k-')!==0)
   .concat([felix,valentin,johannes,ariana]);
  let gespeichert=0;window.saveProfiles=async()=>{gespeichert++;};

  /* ---- 1 Die Wochengrenze haengt am Alter ---- */
  A.grenzen=[kasseGrenzeFr(felix),kasseGrenzeFr(valentin),kasseGrenzeFr(johannes)].join(',');
  A.arianaOhne=kasseDa(ariana)===false;
  A.andereMit=[felix,valentin,johannes].every(kasseDa);

  /* ---- 2 Der Stand ---- */
  const logs=[{id:'l1',version:3,app:APPVER,started:'2026-12-13T10:00:00Z',
   game:{id:'math',title:'Mathe'},
   players:[{id:felix.id,name:'Felix',score:80,gold:2340,answered:20,correct:19}],answers:[]},
   {id:'l2',version:3,app:APPVER,started:'2026-12-13T11:00:00Z',
   game:{id:'math',title:'Mathe'},
   players:[{id:felix.id,name:'Felix',score:60,gold:1000,answered:10,correct:8}],answers:[]},
   {id:'l2v',version:3,app:APPVER,started:'2026-12-13T11:30:00Z',
   game:{id:'math',title:'Mathe'},
   players:[{id:valentin.id,name:'Valentin',score:50,gold:2000,answered:10,correct:9}],answers:[]}];
  window.uniqLogs=()=>logs;
  let st=kasseStand(felix);
  A.verdient=st.verdient===3340;
  A.frei=st.frei===3340;
  /* Abgerundet wird auf Schritte von hundert Muenzen. */
  A.moeglich=st.moeglich===3300;
  A.franken=chf(3300)==='CHF 3.30';

  /* ---- 3 Antrag und Bestaetigung ---- */
  await kasseAntrag(felix,3300);
  st=kasseStand(felix);
  A.offenDa=!!(st.offen&&st.offen.muenzen===3300);
  A.offenGesperrt=st.moeglich===0;
  A.freiOhneOffenes=st.frei===40;
  await kasseZahlen(felix,true);
  st=kasseStand(felix);
  A.bezahlt=st.bezahlt===3300&&!st.offen;
  A.restFrei=st.frei===40;
  A.wocheGezaehlt=st.dieseWoche===3300;
  A.gespeichert=gespeichert>=2;

  /* ---- 4 Die Wochengrenze haelt ---- */
  logs.push({id:'l3',version:3,app:APPVER,started:'2026-12-13T12:00:00Z',
   game:{id:'math',title:'Mathe'},
   players:[{id:felix.id,name:'Felix',score:10,gold:9000,answered:5,correct:5}],answers:[]});
  st=kasseStand(felix);
  A.vielVerdient=st.frei===9040;
  A.wochenRest=st.moeglich===3700;        /* 7000 minus 3300 */
  await kasseAntrag(felix,3700);await kasseZahlen(felix,true);
  st=kasseStand(felix);
  A.wocheVoll=st.moeglich===0&&st.wocheFrei===0;
  A.restBleibt=st.frei===5340;

  /* ---- 5 Eine abgelehnte Auszahlung kostet nichts ---- */
  const v0=kasseStand(valentin);
  await kasseAntrag(valentin,1000);
  await kasseZahlen(valentin,false);
  const v1=kasseStand(valentin);
  A.abgelehnt=!v1.offen&&v1.bezahlt===v0.bezahlt;

  /* ---- 6 Der Schirm ---- */
  viewKasse(felix,{});
  A.schirmVoll=!!document.querySelector('main')&&
   document.querySelector('main').textContent.indexOf('CHF 7.00')>=0;
  viewKasse(valentin,{});
  A.schirmKnopf=!!document.querySelector('main button.big');

  /* ---- 7 Die Erklaerung steht am Zaehler ---- */
  {const R={id:'t',players:[felix],game:MATH_GAME,mode:'learn',diff:'medium',adaptive:false,
    started:new Date(),pool:[],used:new Set(),answers:[],score:[12],gold:[340],streak:[0],
    best:[0],lives:3,level:2,up:0,down:0,q:0,masteries:{},timer:null,ended:false,target:9,
    retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   const el=hud(R);
   const muenze=[...el.querySelectorAll('span')].find(x=>x.textContent.indexOf('🪙')===0);
   A.zaehlerDa=!!muenze;
   A.zaehlerErklaert=!!(muenze&&muenze.getAttribute('title')
    &&muenze.getAttribute('title').indexOf(t('goldErklaert'))>=0);
   A.zaehlerTippbar=!!(muenze&&muenze.getAttribute('role')==='button');}

  /* ---- 8 Die Verwaltung zeigt offene Antraege ---- */
  await kasseAntrag(johannes,2000);
  S.admin=true;viewAdmin('players');
  const txt=document.querySelector('main').textContent;
  A.adminZeigt=txt.indexOf('Johannes · CHF 2.00')>=0;
  A.adminKnopf=[...document.querySelectorAll('main button')]
   .some(x=>x.textContent===t('kasseBestaetigen'));
  S.admin=false;
  return A;});

 pruef('ein Franken je Lebensjahr',r.grenzen==='7,10,12',r.grenzen);
 pruef('ohne Geburtstag keine Kasse',r.arianaOhne);
 pruef('mit Geburtstag schon',r.andereMit);
 pruef('der Stand summiert die Läufe',r.verdient);
 pruef('nichts ausgezahlt heisst alles frei',r.frei);
 pruef('ausgezahlt wird in Schritten von zehn Rappen',r.moeglich);
 pruef('der Betrag steht in Franken da',r.franken);
 pruef('der Antrag steht offen',r.offenDa);
 pruef('ein offener Antrag sperrt den nächsten',r.offenGesperrt);
 pruef('der offene Betrag ist gebunden',r.freiOhneOffenes);
 pruef('die Bestätigung bucht ab',r.bezahlt);
 pruef('der Rest bleibt stehen',r.restFrei);
 pruef('die Woche zählt mit',r.wocheGezaehlt);
 pruef('beides wird im Profil gesichert',r.gespeichert);
 pruef('mehr Münzen heissen mehr Guthaben',r.vielVerdient);
 pruef('die Wochengrenze deckelt den Antrag',r.wochenRest);
 pruef('ist die Woche voll, geht nichts mehr',r.wocheVoll);
 pruef('das Guthaben bleibt bis zur nächsten Woche',r.restBleibt);
 pruef('eine Zurückweisung kostet keine Münzen',r.abgelehnt);
 pruef('der Schirm nennt die Wochengrenze',r.schirmVoll);
 pruef('und bietet den Knopf an',r.schirmKnopf);
 pruef('der Münzzähler steht im Lauf',r.zaehlerDa);
 pruef('und erklärt sich beim Zeigen',r.zaehlerErklaert);
 pruef('auf dem iPad auch beim Tippen',r.zaehlerTippbar);
 pruef('die Verwaltung zeigt den Antrag',r.adminZeigt);
 pruef('mit einem Knopf zum Bestätigen',r.adminKnopf);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 /* ---- 8 Münzen aus dem Lernen ---- */
 const lern=await pg.evaluate(async()=>{
  const A={};
  const p={id:'k-lern',name:'Lern',avatar:'🐢',geb:'2016-01-01'};
  S.profiles=S.profiles.filter(x=>x.id!==p.id).concat([p]);
  window.saveProfiles=async()=>{};
  const bau=(richtig,gesamt)=>{
   const R={id:'t'+Math.random(),players:[p],game:MATH_GAME,mode:'learn',diff:'medium',
    adaptive:false,started:new Date(),pool:[],used:new Set(),answers:[],score:[0],
    streak:[0],best:[0],lives:3,level:2,up:0,down:0,q:0,masteries:{[p.id]:{}},timer:null,
    ended:false,target:gesamt,retry:[],extra:0,gen:true,topics:null,cards:new Set(),
    sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   for(let i=0;i<gesamt;i++)R.answers.push({itemId:'x'+i,type:'num',player:p.id,
    correct:i<richtig,ms:1000,points:0,given:'1',expected:'1'});
   return R;};
  /* finishRun schreibt das Protokoll; hier zaehlt nur R.gold davor. */
  window.saveLog=async()=>{};
  const R1=bau(19,20);await finishRun(R1,false);A.sauber=R1.gold[0];
  const R2=bau(12,20);await finishRun(R2,false);A.normal=R2.gold[0];
  const R3=bau(5,5);await finishRun(R3,false);A.kurz=R3.gold[0];
  return A;});
 pruef('eine saubere Runde zahlt doppelt',lern.sauber===19*5*2,lern.sauber);
 pruef('eine gewöhnliche Runde zahlt einfach',lern.normal===12*5,lern.normal);
 pruef('eine kurze Runde bekommt keinen Bonus',lern.kurz===5*5,lern.kurz);

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
