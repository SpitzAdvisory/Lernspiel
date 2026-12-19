/* Was eine Runde einbringt, und was nicht.

   Urs verlangt: Aufgaben weit unter dem eigenen Niveau sollen nichts
   eintragen, Ehrgeiz soll sich lohnen, Fleiss zählt und nicht nur der
   Treffer, Betrug wird bestraft. Gleichmässige Arbeit über die Woche
   soll mehr bringen als ein Kraftakt am Sonntagabend, Wochentage mehr
   als das Wochenende, früh mehr als spät.

   Geprüft wird die Formel selbst, nicht der Durchgang: jede Regel
   einzeln, mit erfundenen Protokollen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/regeltest';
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
 await pg.waitForFunction(()=>typeof muenzenFuerLauf==='function');
 await pg.waitForTimeout(1200);

 const r=await pg.evaluate(()=>{
  const A={};S.lang='de';
  const p={id:'r-kind',name:'Kind',avatar:'🐢',geb:'2014-01-01'};
  S.profiles=S.profiles.filter(x=>x.id!==p.id).concat([p]);
  let logs=[];window.uniqLogs=()=>logs;

  /* Ein Lauf mit n Antworten. Die Uhr wird gestellt, damit Wochentag
     und Tageszeit nicht vom Zufall des Prüflaufs abhängen. */
  const lauf=(o)=>{
   o=o||{};
   const n=o.n||10;
   const R={id:'t'+Math.random(),players:[p],game:MATH_GAME,mode:'learn',
    started:o.start||new Date().toISOString(),answers:[],gold:[o.spiel||0]};
   for(let i=0;i<n;i++)R.answers.push({itemId:'x',player:p.id,
    prompt:(o.gleich?'immer dieselbe':'Aufgabe '+i),
    lv:o.lv||2,correct:o.falsch?i>=o.falsch:true,
    ms:o.ms!=null?o.ms:3000,hints:o.hilfe?1:undefined});
   return R;};
  const bild=(o,jetzt)=>{
   const echt=Date;
   if(jetzt)window.Date=class extends echt{
    constructor(...a){return a.length?new echt(...a):new echt(jetzt);}
    static now(){return new echt(jetzt).getTime();}};
   const R=lauf(o);
   const bi=muenzenFuerLauf(R,p,0);
   window.Date=echt;
   return bi;};

  /* ---- 1 Grundwert: Fleiss zaehlt mit ---- */
  const di=new Date('2026-12-15T14:00:00');      /* Dienstag, 14 Uhr */
  const b1=bild({n:10,lv:2},di);
  A.alleRichtig=b1.roh;                           /* 10 × (2+3) × 1.0 */
  const b2=bild({n:10,lv:2,falsch:4},di);         /* 4 falsche zuerst */
  A.mitFehlern=b2.roh;                            /* 4×2 + 6×5 */

  /* ---- 2 Die Stufe ---- */
  A.leichteStufe=bild({n:10,lv:1},di).roh;        /* ×0.6 */
  A.schwereStufe=bild({n:10,lv:3},di).roh;        /* ×1.5 */

  /* ---- 3 Zu leicht gewaehlt ---- */
  logs=[{id:'alt',started:'2026-12-14T10:00:00Z',game:{id:'math'},
   players:[{id:p.id,gold:0}],
   answers:Array.from({length:40},(_,i)=>({player:p.id,lv:1,correct:true,
    ms:3000,prompt:'alt '+i}))}];
  const b3=bild({n:10,lv:1},di);
  A.zuLeicht=b3.leicht===true;
  A.zuLeichtWenig=b3.roh;                         /* 10 × 5 × 0.6 × 0.3 */
  logs=[];

  /* ---- 4 Wiederholung ---- */
  const b4=bild({n:10,lv:2,gleich:true},di);
  A.wiederholt=b4.wieder;                         /* ab dem vierten Mal */
  A.wiederholtRoh=b4.roh;                         /* nur die ersten drei zaehlen */

  /* ---- 4b Wiederholung in Ruhe ist kein Betrug ----
     Eine Unit hat endlich viele Aufgaben. Wer sie an einem Morgen
     mehrfach uebt, trifft zwangslaeufig auf dieselben; richtig und in
     Ruhe beantwortet, bleibt das Ueben. Erst dieselbe Aufgabe im
     Sekundentakt sieht nach Abkuerzung aus. */
  const b4b=bild({n:20,lv:3,gleich:true},di);     /* 3000 ms je Antwort */
  A.wiederRuhigKeinBetrug=b4b.betrug===false;
  A.wiederRuhigGezaehlt=b4b.wieder===17;          /* abgewertet bleiben sie */
  A.wiederRuhigNullSchnell=b4b.wiederSchnell===0;
  const b4c=bild({n:20,lv:3,gleich:true,ms:1200},di);
  A.wiederHastigBetrug=b4c.betrug===true;
  A.wiederHastigGezaehlt=b4c.wiederSchnell===17;

  /* ---- 5 Hilfe halbiert ---- */
  A.mitHilfe=bild({n:10,lv:2,hilfe:true},di).roh;

  /* ---- 6 Zu schnell ---- */
  const b6=bild({n:10,lv:2,ms:300},di);
  A.schnell=b6.schnell===10;
  A.schnellNichts=b6.roh===0;
  A.schnellBetrug=b6.betrug===true;

  /* ---- 7 Wochentag und Tageszeit ---- */
  A.dienstag=bild({n:4,lv:2},new Date('2026-12-15T14:00:00')).wochentag;
  A.sonntag=bild({n:4,lv:2},new Date('2026-12-13T14:00:00')).wochentag;
  A.frueh=bild({n:4,lv:2},new Date('2026-12-15T09:00:00')).tageszeit;
  A.abend=bild({n:4,lv:2},new Date('2026-12-15T21:00:00')).tageszeit;

  /* ---- 8 Die Serie ---- */
  logs=[0,1,2].map(k=>{const d=new Date('2026-12-15T10:00:00');
   d.setDate(d.getDate()-1-k);
   return {id:'s'+k,started:d.toISOString(),game:{id:'math'},
    players:[{id:p.id,gold:10}],answers:[]};});
  A.serie=bild({n:4,lv:2},di).serie;              /* drei Tage davor plus heute */
  logs=[];

  /* ---- 9 Der Tagesdeckel ---- */
  logs=[{id:'heute',started:new Date('2026-12-15T09:00:00').toISOString(),
   game:{id:'math'},players:[{id:p.id,gold:2900}],answers:[]}];
  const b9=bild({n:10,lv:3,spiel:1000},di);
  A.deckelGriff=b9.deckel>0;
  A.deckelSumme=b9.summe;                         /* 12 × 1000 × 0.25 = 3000 */
  logs=[];

  /* ---- 10 Betrug und Strafe ---- */
  const b10=bild({n:10,lv:2,gleich:true,ms:200},di);
  A.betrug=b10.betrug===true&&b10.summe===0;
  logs=[{id:'frueher',started:new Date('2026-12-14T10:00:00').toISOString(),
   game:{id:'math'},players:[{id:p.id,gold:0,betrug:true}],answers:[]}];
  const b11=bild({n:10,lv:2,gleich:true,ms:200},di);
  A.strafe=b11.strafe===MUENZ_STRAFE&&b11.summe===-MUENZ_STRAFE;
  logs=[];

  /* ---- 11 Die Uhr des Geraets ---- */
  logs=[{id:'spaeter',started:new Date('2026-12-20T10:00:00').toISOString(),
   game:{id:'math'},players:[{id:p.id,gold:10}],answers:[]}];
  const b12=bild({n:4,lv:2},di);
  A.uhr=b12.uhr===true&&b12.wochentag===0.6&&b12.tageszeit===0.5;
  logs=[];

  /* ---- 12 Die Zeile fuer das Kind ---- */
  {const R=lauf({n:10,lv:3});
   R.muenzBild=[muenzenFuerLauf(R,p,0)];
   const z=muenzZeile(R,0);
   A.zeile=!!(z&&z.textContent&&z.textContent.indexOf('Stufe')>=0);}
  return A;});

 pruef('zehn richtige auf mittlerer Stufe',r.alleRichtig===50,r.alleRichtig);
 pruef('ein Versuch zählt auch ohne Treffer',r.mitFehlern===38,r.mitFehlern);
 pruef('die leichte Stufe bringt weniger',r.leichteStufe===30,r.leichteStufe);
 pruef('die schwere Stufe bringt mehr',r.schwereStufe===75,r.schwereStufe);
 pruef('zu leicht gewählt fällt auf',r.zuLeicht);
 pruef('und bringt fast nichts',r.zuLeichtWenig===9,r.zuLeichtWenig);
 pruef('ab dem vierten Mal zählt dieselbe Aufgabe nicht',r.wiederholt===7,r.wiederholt);
 pruef('nur die ersten drei bringen Münzen',r.wiederholtRoh===15,r.wiederholtRoh);
 pruef('Wiederholung in Ruhe ist kein Betrug',r.wiederRuhigKeinBetrug);
 pruef('abgewertet werden die Wiederholungen trotzdem',r.wiederRuhigGezaehlt,r.wiederRuhigGezaehlt);
 pruef('ruhige Wiederholungen zählen nicht als hastig',r.wiederRuhigNullSchnell);
 pruef('dieselbe Aufgabe im Sekundentakt gilt als Betrug',r.wiederHastigBetrug);
 pruef('und wird als hastige Wiederholung gezählt',r.wiederHastigGezaehlt,r.wiederHastigGezaehlt);
 pruef('ein Hinweis halbiert die Aufgabe',r.mitHilfe===25,r.mitHilfe);
 pruef('zu schnelle Treffer zählen nicht',r.schnell&&r.schnellNichts);
 pruef('und gelten als Betrug',r.schnellBetrug);
 pruef('Dienstag zählt voll',r.dienstag===1,r.dienstag);
 pruef('Sonntag zählt weniger',r.sonntag===0.6,r.sonntag);
 pruef('der Vormittag zählt am meisten',r.frueh===1.15,r.frueh);
 pruef('der späte Abend am wenigsten',r.abend===0.5,r.abend);
 pruef('drei Tage in Folge geben einen Zuschlag',r.serie===1.3,r.serie);
 pruef('der Tagesdeckel greift',r.deckelGriff);
 pruef('und lässt genau ein Viertel der Woche zu',r.deckelSumme===100,r.deckelSumme);
 pruef('Betrug bringt null',r.betrug);
 pruef('der zweite Betrug in der Woche kostet',r.strafe);
 pruef('eine zurückgestellte Uhr bringt die schlechtesten Faktoren',r.uhr);
 pruef('das Kind liest die Rechnung',r.zeile);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
