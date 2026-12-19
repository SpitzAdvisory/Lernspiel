/* Die Noten.

   Das Kind trägt Datum, Fach, Note und Gewicht selbst ein. Die Liste
   steht nur hinter einem gesetzten Code; ohne Code sieht es den Hinweis
   und den Weg, einen zu setzen. Die Verwaltung zeigt eine Übersicht
   über alle Kinder.

   Schweizer Skala: 1 bis 6, 6 ist die beste Note, Viertelsschritte. Das
   Gewicht ist ein Faktor; eine Prüfung kann doppelt zählen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/notentest';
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
 await pg.waitForFunction(()=>typeof viewNoten==='function'&&typeof notenSchnitt==='function');
 await pg.waitForTimeout(1200);

 const r=await pg.evaluate(async()=>{
  const A={};S.lang='de';
  const p={id:'n-kind',name:'Valentin',avatar:'🚀',geb:'2016-09-28'};
  S.profiles=S.profiles.filter(x=>x.id!==p.id).concat([p]);
  let gespeichert=0;window.saveProfiles=async()=>{gespeichert++;};
  window.confirm=()=>true;

  /* ---- 1 Der gewichtete Schnitt ---- */
  A.schnittEinfach=notenSchnitt([{note:5,gewicht:1},{note:4,gewicht:1}]);
  A.schnittGewichtet=notenSchnitt([{note:6,gewicht:2},{note:3,gewicht:1}]);
  A.schnittLeer=notenSchnitt([])===null;

  /* ---- 2 Eintragen ueber den Schirm ---- */
  viewNoten(p,{});
  const feld=n=>document.querySelectorAll('main input')[n];
  const setz=(d,f,n,g)=>{
   const i=document.querySelectorAll('main input');
   i[0].value=d;i[1].value=f;i[2].value=String(n);i[3].value=String(g);
   [...document.querySelectorAll('main button')]
    .find(x=>x.textContent===t('notenDazu')).click();};
  setz('2026-12-01','Mathematik',5.5,1);
  await new Promise(r=>setTimeout(r,40));
  A.eineNote=(p.noten||[]).length===1;
  A.gesichert=gespeichert>=1;
  setz('2026-12-05','Mathematik',4,2);
  await new Promise(r=>setTimeout(r,40));
  setz('2026-11-20','Deutsch',5,1);
  await new Promise(r=>setTimeout(r,40));
  A.dreiNoten=(p.noten||[]).length===3;

  /* ---- 3 Die Liste und die Schnitte ---- */
  const l=notenListe(p);
  A.sortiert=l[0].d==='2026-12-05'&&l[2].d==='2026-11-20';
  const faecher=notenNachFach(l);
  A.faecher=faecher.map(x=>x.fach).join(',');
  const mathe=faecher.find(x=>x.fach==='Mathematik');
  A.matheSchnitt=mathe.schnitt;            /* (5.5 + 4·2) / 3 */
  A.gesamt=notenSchnitt(l);

  /* ---- 4 Was nicht durchgeht ---- */
  const vorher=(p.noten||[]).length;
  setz('2026-12-07','',5,1);
  await new Promise(r=>setTimeout(r,40));
  A.ohneFach=(p.noten||[]).length===vorher;
  setz('2026-12-07','Sport',7,1);
  await new Promise(r=>setTimeout(r,40));
  A.zuHoch=(p.noten||[]).length===vorher;
  setz('2026-12-07','Sport',0.5,1);
  await new Promise(r=>setTimeout(r,40));
  A.zuTief=(p.noten||[]).length===vorher;
  /* Viertelsschritte: 4,3 wird zu 4,25. */
  setz('2026-12-07','Sport',4.3,1);
  await new Promise(r=>setTimeout(r,40));
  A.gerundet=(p.noten||[]).some(x=>x.fach==='Sport'&&x.note===4.25);

  /* ---- 5 Loeschen ---- */
  const nachher=(p.noten||[]).length;
  viewNoten(p,{});
  /* Der Schluessel heisst del; t('delete') gab frueher das Wort roh aus
     und der Knopf trug darum das englische Wort auf jedem Schirm. */
  A.loeschKnopf=t('del');
  [...document.querySelectorAll('main button')]
   .filter(x=>x.textContent===t('del'))[0].click();
  await new Promise(r=>setTimeout(r,40));
  A.geloescht=(p.noten||[]).length===nachher-1;

  /* ---- 6 Der Code schuetzt die Liste ---- */
  A.ohneCode=codeGesetzt(p)===false;
  return A;});

 pruef('der Löschknopf trägt ein deutsches Wort',r.loeschKnopf==='Löschen',r.loeschKnopf);
 pruef('der einfache Schnitt stimmt',r.schnittEinfach===4.5,r.schnittEinfach);
 pruef('das Gewicht zählt',r.schnittGewichtet===5,r.schnittGewichtet);
 pruef('ohne Noten gibt es keinen Schnitt',r.schnittLeer);
 pruef('eine Note lässt sich eintragen',r.eineNote);
 pruef('und wird im Profil gesichert',r.gesichert);
 pruef('drei Noten stehen da',r.dreiNoten);
 pruef('die Liste steht nach Datum, neueste zuerst',r.sortiert);
 pruef('die Fächer stehen alphabetisch',r.faecher==='Deutsch,Mathematik',r.faecher);
 pruef('der Schnitt je Fach rechnet mit dem Gewicht',r.matheSchnitt===4.5,r.matheSchnitt);
 pruef('der Gesamtschnitt ebenso',r.gesamt===4.63,r.gesamt);
 pruef('ohne Fach kommt nichts dazu',r.ohneFach);
 pruef('eine 7 gibt es nicht',r.zuHoch);
 pruef('eine halbe Note auch nicht',r.zuTief);
 pruef('4,3 wird auf 4,25 gerundet',r.gerundet);
 pruef('eine Note lässt sich löschen',r.geloescht);
 pruef('ohne Code bleibt die Liste zu',r.ohneCode);
 pruef('keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [z,n,x] of aus){if(z==='FAIL')schlecht++;console.log('  '+z+'  '+n+(x?'   '+x:''));}
 console.log(schlecht?('  '+schlecht+' GEFALLEN'):('  '+aus.length+' Prüfungen, alles bestanden'));
 process.exit(schlecht?1:0);
})();
