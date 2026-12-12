/* Die Spielerliste darf beim Speichern nichts verlieren.

   Am 12.12.2026 war Ariana einen Tag in profiles.json. Felix spielte
   den Drachen, seine App schrieb ihre drei Spieler zurück, und Ariana
   war weg. Dieselbe Stelle trifft die Kinder untereinander, sobald
   zwei Geräte zugleich offen sind.

   Geprüft wird saveProfiles() gegen einen nachgebauten Speicher: ein
   fremder Spieler, ein fremder Fortschritt, eine eigene Änderung, eine
   Löschung und der Fall, dass die Datei nicht lesbar ist. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/profiltest';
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
 await pg.waitForFunction(()=>typeof saveProfiles==='function');

 const r=await pg.evaluate(async()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  const tief=o=>JSON.parse(JSON.stringify(o));
  /* Nachgebauter Speicher: eine Datei, zwei Instanzen greifen zu. */
  const bau=inhalt=>{const s={datei:tief(inhalt),schreibt:0,liest:0,lesefehler:false,
   async read(n){s.liest++;if(s.lesefehler)throw new Error('kaputt');
    return n==='profiles.json'?tief(s.datei):null;},
   async write(n,v){s.schreibt++;if(n==='profiles.json')s.datei=tief(v);}};return s;};
  const spieler=(id,name,zusatz)=>Object.assign({id,name,avatar:'🐢',unlockAll:false},zusatz||{});
  const stand=()=>S.store.datei.map(x=>x.name).sort().join(',');
  const hol=n=>S.store.datei.find(x=>x.name===n);
  const alteProfile=S.profiles,alterStore=S.store;

  /* 1 Ein Spieler, den ein anderes Gerät angelegt hat, bleibt. */
  S.store=bau([spieler('a','Felix'),spieler('b','Valentin'),spieler('c','Ariana')]);
  S.profiles=[spieler('a','Felix'),spieler('b','Valentin')];
  profilStandSetzen(S.profiles);
  await saveProfiles();
  p('Der fremde Spieler bleibt erhalten',stand()==='Ariana,Felix,Valentin',stand());

  /* 2 Eigene Änderung gewinnt für den eigenen Spieler. */
  S.store=bau([spieler('a','Felix',{stufe:1}),spieler('b','Valentin',{stufe:1})]);
  S.profiles=[spieler('a','Felix',{stufe:1}),spieler('b','Valentin',{stufe:1})];
  profilStandSetzen(S.profiles);
  S.profiles[0].stufe=4;
  await saveProfiles();
  p('Die eigene Änderung wird geschrieben',hol('Felix').stufe===4,hol('Felix').stufe);

  /* 3 Fremder Fortschritt an einem Spieler, den dieses Gerät nicht
     angefasst hat, überlebt. Das ist der Fall zweier iPads. */
  S.store=bau([spieler('a','Felix',{stufe:1}),spieler('b','Valentin',{stufe:1})]);
  S.profiles=[spieler('a','Felix',{stufe:1}),spieler('b','Valentin',{stufe:1})];
  profilStandSetzen(S.profiles);
  S.profiles[0].stufe=4;                       /* hier gespielt */
  S.store.datei[1].stufe=9;                    /* anderes Gerät war schneller */
  await saveProfiles();
  p('Fremder Fortschritt bleibt stehen',hol('Valentin').stufe===9,hol('Valentin').stufe);
  p('Der eigene Fortschritt bleibt daneben',hol('Felix').stufe===4,hol('Felix').stufe);

  /* 4 Gelöscht bleibt gelöscht. */
  S.store=bau([spieler('a','Felix'),spieler('b','Valentin')]);
  S.profiles=[spieler('a','Felix'),spieler('b','Valentin')];
  profilStandSetzen(S.profiles);
  PROFIL_WEG.add('b');S.profiles=S.profiles.filter(x=>x.id!=='b');
  await saveProfiles();
  p('Der gelöschte Spieler kommt nicht zurück',stand()==='Felix',stand());
  await saveProfiles();
  p('Auch beim zweiten Speichern nicht',stand()==='Felix',stand());
  PROFIL_WEG.delete('b');

  /* 5 Der eingebaute Testspieler steht nie in der Datei. */
  S.store=bau([spieler('a','Felix')]);
  S.profiles=withTest([spieler('a','Felix')]);
  profilStandSetzen(S.profiles);
  await saveProfiles();
  p('Der Testspieler wird nicht gespeichert',
    S.store.datei.every(x=>x.id!=='test'&&!x.builtin),JSON.stringify(S.store.datei.map(x=>x.id)));

  /* 6 Lässt sich die Datei nicht lesen, wird wie bisher geschrieben.
     Ein Lesefehler darf das Speichern nicht verhindern. */
  S.store=bau([spieler('a','Felix')]);
  S.profiles=[spieler('a','Felix',{stufe:2})];
  profilStandSetzen(S.profiles);
  S.store.lesefehler=true;
  await saveProfiles();
  p('Ohne lesbare Datei wird trotzdem gespeichert',
    S.store.schreibt===1&&hol('Felix').stufe===2,
    'schreibt '+S.store.schreibt);

  /* 7 Der Abzug wird nach dem Schreiben nachgeführt: ein zweites
     Speichern ohne Änderung darf den fremden Stand nicht überschreiben. */
  S.store=bau([spieler('a','Felix',{stufe:1})]);
  S.profiles=[spieler('a','Felix',{stufe:1})];
  profilStandSetzen(S.profiles);
  await saveProfiles();
  S.store.datei[0].stufe=7;
  await saveProfiles();
  p('Ein Speichern ohne eigene Änderung ändert nichts',hol('Felix').stufe===7,hol('Felix').stufe);

  S.profiles=alteProfile;S.store=alterStore;
  return a;
 });
 for(const [ok,n,x] of r)pruef(n,ok,x);
 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
