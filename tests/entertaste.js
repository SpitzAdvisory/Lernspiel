/* Die Eingabetaste.

   Johannes meldete am 13.12.2026, die App springe beim Schreiben
   vorwärts und lasse Aufgaben aus. Der Griff, den die Eingabetaste
   auslöst, steht in S.onEnter. Die Rückmeldung einer beantworteten
   Aufgabe setzt ihn auf «weiter». Jede Aufgabenart, die keinen eigenen
   Griff setzt - Auswahl, Tafel, Kopfrechnen, Paare, Handschrift,
   Sprechen -, erbte ihn und sprang beim ersten Tastendruck weiter,
   unbeantwortet. In der Tafel traf es jeden Zeilenwechsel: die Taste
   schob den Schreibzeiger eine Zeile tiefer und löste zugleich das
   stehengebliebene «weiter» aus.

   Geprüft wird beides: kein geerbter Griff, und die Arten, die einen
   eigenen setzen, behalten ihn. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/entertest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:900,height:1000}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof renderQuestion==='function');

 const r=await pg.evaluate(()=>{
  const A={};
  const lauf=(item,mode)=>{
   const R={id:'t',players:[TEST_PLAYER],game:FRV_GAME,mode:mode||'learn',diff:'medium',adaptive:false,
    started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
    level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:9,
    retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
   S.run=R;
   const Q=prepare(item,'medium');Q.t0=performance.now();R.cur=Q;
   return {R,Q};};
  const mach=(de,fr)=>({type:'input',fr:true,nat:de,answer:fr,accept:[],
   id:'w-'+fr,topic:'tp',difficulty:1,prompt:'Schreibe auf Französisch:\n'+de});
  const woerter=[['Strasse','la rue'],['gross','grand'],['er heisst','il s’appelle'],
   ['wir beginnen','nous commençons'],['sie hebt','elle lève']];
  const tafel=()=>({type:'tafel',id:'tafel-e',topic:'tp',difficulty:1,fr:true,
   prompt:'Schreibe die fünf Wörter auf Französisch.',
   teile:woerter.map(([de,fr])=>({de,fr,accept:[],sound:fr,quelle:mach(de,fr)})),
   answer:woerter.map(x=>x[1]).join(', ')});
  const enterAb=el=>(el||document).dispatchEvent(
   new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));

  /* ---- 1 Die Tafel erbt keinen Griff ---- */
  {const {R,Q}=lauf(tafel(),'tafel');
   let geerbt=0;S.onEnter=()=>{geerbt++;};
   renderQuestion(R,Q);
   A.tafelGriff=S.onEnter===null||S.onEnter===undefined;
   const f=[...document.querySelectorAll('main input.tafelfeld')];
   A.tafelFelder=f.length;
   f[0].value='la rue';enterAb(f[0]);
   A.tafelGeerbt=geerbt;
   A.tafelFokus=document.activeElement===f[1];
   A.tafelOffen=R.answers.length===0;
   /* Die letzte Zeile prüft: alle Felder füllen, dann die Taste. */
   woerter.forEach(([,fr],i)=>{f[i].value=fr;});
   enterAb(f[4]);
   A.tafelGeprueft=R.answers.length===1&&R.answers[0].correct===true;
   A.tafelGeerbt2=geerbt;}

  /* ---- 2 Die Auswahl erbt keinen Griff ---- */
  {const it=choiceItem('Was heisst «la rue»?','die Strasse',['der Weg','der Platz']);
   it.id='c1';it.topic='tp';it.difficulty=1;
   const {R,Q}=lauf(it);
   let geerbt=0;S.onEnter=()=>{geerbt++;};
   renderQuestion(R,Q);
   A.wahlGriff=S.onEnter===null||S.onEnter===undefined;
   enterAb();
   A.wahlGeerbt=geerbt;
   A.wahlOffen=R.answers.length===0;}

  /* ---- 3 Das Schreibfeld behält seinen eigenen Griff ---- */
  {const {R,Q}=lauf(mach('Strasse','la rue'));
   renderQuestion(R,Q);
   A.feldGriff=typeof S.onEnter==='function';
   const inp=document.querySelector('main input.answerbox');
   inp.value='la rue';
   enterAb(inp);
   A.feldGeprueft=R.answers.length===1&&R.answers[0].correct===true;}

  /* ---- 4 Nach der Antwort trägt die Taste weiter ---- */
  {const {R,Q}=lauf(mach('gross','grand'));
   renderQuestion(R,Q);
   const inp=document.querySelector('main input.answerbox');
   inp.value='grand';enterAb(inp);
   A.nachAntwortGriff=typeof S.onEnter==='function';}

  return A;});

 pruef('die Tafel übernimmt keinen fremden Griff',r.tafelGriff);
 pruef('fünf Felder stehen',r.tafelFelder===5,r.tafelFelder);
 pruef('die Taste löst in der Tafel kein «weiter» aus',r.tafelGeerbt===0,r.tafelGeerbt);
 pruef('sie schiebt den Schreibzeiger eine Zeile weiter',r.tafelFokus);
 pruef('der Block bleibt unbeantwortet stehen',r.tafelOffen);
 pruef('in der letzten Zeile prüft sie den Block',r.tafelGeprueft);
 pruef('auch dabei kein fremdes «weiter»',r.tafelGeerbt2===0,r.tafelGeerbt2);
 pruef('die Auswahl übernimmt keinen fremden Griff',r.wahlGriff);
 pruef('die Taste springt dort nicht weiter',r.wahlGeerbt===0,r.wahlGeerbt);
 pruef('die Auswahl bleibt unbeantwortet stehen',r.wahlOffen);
 pruef('das Schreibfeld setzt seinen eigenen Griff',r.feldGriff);
 pruef('und prüft auf die Taste',r.feldGeprueft);
 pruef('nach der Antwort trägt die Taste weiter',r.nachAntwortGriff);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
