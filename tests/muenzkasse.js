/* Die Münzkasse und die Monatsabrechnung.

   Tausend Münzen sind ein Franken. Die Woche ist nach dem Alter
   gedeckelt - ein Franken je Lebensjahr -, der Monat auf das Vierfache:
   Johannes 48, Valentin 40, Felix 28. Ariana hat keinen Geburtstag im
   Profil und darum keine Kasse.

   Abgerechnet wird am ersten Tag jedes Monats. Die App legt die
   Abrechnung des Vormonats vor, ein Elternteil bestätigt sie in der
   Verwaltung, und was darüber liegt, bleibt als Guthaben stehen. */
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
 await pg.waitForTimeout(1200);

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

  /* ---- 1 Die Grenzen haengen am Alter ---- */
  A.grenzen=[kasseGrenzeFr(felix),kasseGrenzeFr(valentin),kasseGrenzeFr(johannes)].join(',');
  A.monatsgrenzen=[felix,valentin,johannes].map(p=>kasseStand(p).grenzeMonat).join(',');
  A.arianaOhne=kasseDa(ariana)===false;

  /* ---- 2 Der Stand ---- */
  const logs=[];
  const lauf=(p,gold,tag)=>logs.push({id:'l'+logs.length,version:3,app:APPVER,
   started:tag+'T10:00:00Z',game:{id:'math',title:'Mathe'},
   players:[{id:p.id,name:p.name,score:10,gold,answered:10,correct:9}],answers:[]});
  window.uniqLogs=()=>logs;
  lauf(felix,2340,'2026-11-10');lauf(felix,1000,'2026-11-20');
  let st=kasseStand(felix,new Date('2026-12-01T08:00:00'));
  A.verdient=st.verdient===3340;
  A.frei=st.frei===3340;
  A.faellig=st.faellig===3340;
  A.vormonat=st.vormonat.m==='2026-11';
  A.franken=chf(3340)==='CHF 3.34';

  /* ---- 3 Die Abrechnung legt sich an und wird bestaetigt ---- */
  await kasseAbrechnen(felix,new Date('2026-12-01T08:00:00'));
  st=kasseStand(felix,new Date('2026-12-01T08:00:00'));
  A.offenDa=!!(st.offen&&st.offen.muenzen===3340&&st.offen.m==='2026-11');
  A.keineZweite=!(await kasseAbrechnen(felix,new Date('2026-12-01T09:00:00')))
   ||((felix.kasse.monate||[]).length===0);
  await kasseZahlen(felix,true);
  st=kasseStand(felix,new Date('2026-12-01T10:00:00'));
  A.bezahlt=st.bezahlt===3340&&!st.offen;
  A.leer=st.frei===0;
  A.nurEinmal=st.faellig===0;
  A.gespeichert=gespeichert>=2;

  /* ---- 4 Die Monatsgrenze deckelt, der Rest bleibt stehen ---- */
  lauf(johannes,60000,'2026-11-05');
  st=kasseStand(johannes,new Date('2026-12-01T08:00:00'));
  A.jGrenze=st.grenzeMonat===48000;
  A.jFaellig=st.faellig===48000;
  await kasseAbrechnen(johannes,new Date('2026-12-01T08:00:00'));
  await kasseZahlen(johannes,true);
  st=kasseStand(johannes,new Date('2026-12-01T09:00:00'));
  A.jRest=st.frei===12000;
  /* Der naechste Monat holt den Rest. */
  st=kasseStand(johannes,new Date('2027-01-01T08:00:00'));
  A.jNaechster=st.faellig===12000;

  /* ---- 5 Eine zurueckgewiesene Abrechnung kostet nichts ---- */
  lauf(valentin,5000,'2026-11-08');
  await kasseAbrechnen(valentin,new Date('2026-12-01T08:00:00'));
  await kasseZahlen(valentin,false);
  st=kasseStand(valentin,new Date('2026-12-01T09:00:00'));
  A.abgelehnt=!st.offen&&st.bezahlt===0&&st.frei===5000;

  /* ---- 6 Der Schirm ---- */
  viewKasse(valentin,{});
  await new Promise(r=>setTimeout(r,60));
  const txt=document.querySelector('main').textContent;
  A.schirmGrenze=txt.indexOf('CHF 40.00')>=0;
  A.schirmStand=txt.indexOf('5000')>=0;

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

  /* ---- 8 Die Verwaltung zeigt offene Abrechnungen ---- */
  await kasseAbrechnen(johannes,new Date('2027-01-01T08:00:00'));
  S.admin=true;viewAdmin('players');
  const atxt=document.querySelector('main').textContent;
  A.adminZeigt=atxt.indexOf('Johannes · CHF 12.00')>=0;
  A.adminMonat=atxt.indexOf('2026-12')>=0;
  A.adminKnopf=[...document.querySelectorAll('main button')]
   .some(x=>x.textContent===t('kasseBestaetigen'));
  S.admin=false;
  return A;});

 pruef('ein Franken je Lebensjahr und Woche',r.grenzen==='7,10,12',r.grenzen);
 pruef('der Monat trägt das Vierfache',r.monatsgrenzen==='28000,40000,48000',r.monatsgrenzen);
 pruef('ohne Geburtstag keine Kasse',r.arianaOhne);
 pruef('der Stand summiert die Läufe',r.verdient);
 pruef('nichts abgerechnet heisst alles frei',r.frei);
 pruef('am Monatsersten ist der Vormonat fällig',r.faellig&&r.vormonat);
 pruef('der Betrag steht in Franken da',r.franken);
 pruef('die Abrechnung liegt offen',r.offenDa);
 pruef('zweimal im selben Monat gibt es sie nicht',r.keineZweite);
 pruef('die Bestätigung bucht ab',r.bezahlt);
 pruef('danach ist das Guthaben leer',r.leer);
 pruef('und im selben Monat kommt nichts nach',r.nurEinmal);
 pruef('beides wird im Profil gesichert',r.gespeichert);
 pruef('Johannes hat 48 Franken im Monat',r.jGrenze);
 pruef('mehr als die Grenze wird nicht fällig',r.jFaellig);
 pruef('der Rest bleibt als Guthaben stehen',r.jRest);
 pruef('und kommt im nächsten Monat',r.jNaechster);
 pruef('eine Zurückweisung kostet keine Münzen',r.abgelehnt);
 pruef('der Schirm nennt die Monatsgrenze',r.schirmGrenze);
 pruef('und den Stand',r.schirmStand);
 pruef('der Münzzähler steht im Lauf',r.zaehlerDa);
 pruef('und erklärt sich beim Zeigen',r.zaehlerErklaert);
 pruef('auf dem iPad auch beim Tippen',r.zaehlerTippbar);
 pruef('die Verwaltung zeigt die Abrechnung',r.adminZeigt);
 pruef('mit dem Monat',r.adminMonat);
 pruef('und einem Knopf zum Bestätigen',r.adminKnopf);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
