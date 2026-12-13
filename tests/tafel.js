/* Wortschatz: die Tafel mit fünf Wörtern.

   Gebaut nach der Untersuchung vom 13.12.2026. Geprüft wird hier, was
   die Untersuchung verlangt: der Hinweis trifft die Fehlerstelle und
   nicht den ersten Buchstaben, ein Wort mit Hilfe gilt nicht als
   gekonnt und kommt wieder, die eigene falsche Schreibung
   verschwindet, und die schwierige Stelle wird an der richtigen Form
   markiert. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/tafeltest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof tafelBlock==='function');

 const r=await pg.evaluate(()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  S.lang='de';

  /* 1 Die Fallen eines Wortes. */
  const f=w=>tafelFallen(w).map(([x,y])=>w.slice(x,y)).join('|');
  p('Akzent wird gefunden',f('lève').indexOf('è')>=0,f('lève'));
  p('Cedille wird gefunden',f('commençons').indexOf('ç')>=0,f('commençons'));
  p('Doppelbuchstabe wird gefunden',f('appelle').indexOf('ll')>=0,f('appelle'));
  p('Apostroph wird gefunden',f('s’appelle').indexOf('’')>=0,f('s’appelle'));
  p('Stumme Endung wird gefunden',f('grand').indexOf('d')>=0,f('grand'));
  p('Ein glattes Wort hat keine Falle',tafelFallen('rue').length===0,f('rue'));

  /* 2 Die Abweichung: der Hinweis trifft die Fehlerstelle. */
  p('Fehlende Stelle am Anfang',tafelAbweichung('lève','')===0);
  /* «lève» hat das è an der zweiten Stelle: Index 1. */
  p('Falscher Buchstabe in der Mitte',tafelAbweichung('lève','leve')===1,tafelAbweichung('lève','leve'));
  p('Abweichung erst am Schluss',tafelAbweichung('appelle','appele')===5,tafelAbweichung('appelle','appele'));
  p('Richtig getippt: keine Stelle vor dem Ende',
    tafelAbweichung('rue','rue')===2,tafelAbweichung('rue','rue'));

  /* 3 Der Block entsteht aus fünf Schreibaufgaben. */
  const mach=(de,fr)=>({type:'input',fr:true,nat:de,answer:fr,accept:[],id:'w-'+fr,topic:'t'});
  p('Eine Schreibaufgabe ist tauglich',tafelTauglich(mach('Strasse','la rue'))===true);
  p('Eine Auswahlaufgabe ist es nicht',
    tafelTauglich({type:'single',options:['a','b'],correct:0})===false);
  p('Eine deutsche Eingabe ist es nicht',
    tafelTauglich({type:'input',answer:'Haus'})===false);
  /* Ganze Sätze gehören nicht auf die Tafel: fünf davon auf einem
     Schirm sind zu viel Schreibarbeit auf einmal. */
  p('Ein kurzer Ausdruck ist tauglich',
    tafelTauglich(mach('Schwimmbad','la piscine'))===true);
  p('Ein ganzer Satz ist es nicht',
    tafelTauglich(mach('Man muss sein Zimmer teilen.',
      'On doit partager sa chambre.'))===false);
  return a;
 });
 for(const [ok,n,x] of r)pruef(n,ok,x);

 /* 4 Der ganze Durchgang: ein Block wird gestellt, getippt, geprüft. */
 const lauf=await pg.evaluate(async()=>{
  S.lang='de';
  const mach=(de,fr)=>({type:'input',fr:true,nat:de,answer:fr,accept:[],
   id:'w-'+fr,topic:'tp',difficulty:1,prompt:'Schreibe auf Französisch:\n'+de});
  const woerter=[['Strasse','la rue'],['er heisst','il s’appelle'],
   ['gross','grand'],['wir beginnen','nous commençons'],['sie hebt','elle lève']];
  const block={type:'tafel',id:'tafel-pruef',topic:'tp',difficulty:1,fr:true,
   prompt:'Schreibe die fünf Wörter auf Französisch.',
   teile:woerter.map(([de,fr])=>({de,fr,accept:[],sound:fr,quelle:mach(de,fr)})),
   answer:woerter.map(x=>x[1]).join(', ')};
  const platz=document.createElement('div');document.body.appendChild(platz);
  const R={id:'t',players:[TEST_PLAYER],game:FRV_GAME,mode:'tafel',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:2,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:5,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
  S.run=R;
  const Q=prepare(block,'medium');Q.t0=performance.now();R.cur=Q;renderQuestion(R,Q);
  await new Promise(r=>setTimeout(r,120));
  const felder=[...document.querySelectorAll('.tafelfeld')];
  const hilfen=[...document.querySelectorAll('.tafelhilf')];
  const erg={zeilen:felder.length,hilfen:hilfen.length,
   boxen:felder.filter(x=>x.classList.contains('tafelboxen')).length,
   akzente:document.querySelectorAll('.akz').length};
  /* Hilfe ohne eigenen Versuch gibt es nicht. */
  hilfen[0].click();
  erg.ohneVersuch=felder[0].value;
  erg.meldung=(document.querySelector('.card p.small')||{}).textContent||'';
  /* Mit falschem Versuch trifft die Hilfe die Fehlerstelle. */
  felder[4].value='elle leve';hilfen[4].click();
  erg.nachHilfe=felder[4].value;
  /* Vier richtig, eines bleibt falsch. */
  felder[0].value='la rue';felder[1].value='il s’appelle';
  felder[2].value='grand';felder[3].value='nous commencons';
  document.querySelectorAll('.btn.big').forEach(b=>{if(/prüf|check|vérif/i.test(b.textContent))b.click();});
  await new Promise(r=>setTimeout(r,150));
  erg.nachPruefung=felder.map(x=>x.value);
  erg.loesungen=[...document.querySelectorAll('.tafelloesung.da')].length;
  erg.fallen=[...document.querySelectorAll('.tafelloesung .falle')].map(x=>x.textContent);
  erg.wieder=R.retry.length;
  erg.klassen=felder.map(x=>x.classList.contains('ok')?'ok':x.classList.contains('bad')?'bad':'-');
  const gm=R.masteries[TEST_PLAYER.id][FRV_GAME.id]||{};
  erg.stand=Object.keys(gm).sort().join(',');
  erg.standKiste=(gm['w-la rue']||{}).box+'/'+(gm['w-nous commençons']||{}).box;
  erg.ton=[...document.querySelectorAll('.tafelton')].filter(x=>!x.disabled).length;
  platz.remove();
  return erg;
 });
 pruef('Fünf Zeilen stehen auf dem Schirm',lauf.zeilen===5,lauf.zeilen);
 pruef('Jede Zeile hat eine Hilfe',lauf.hilfen===5,lauf.hilfen);
 pruef('Kurze Wörter bekommen Kästchen',lauf.boxen===5,lauf.boxen);
 pruef('Die Akzenttasten stehen da',lauf.akzente>=10,lauf.akzente);
 pruef('Ohne eigenen Versuch keine Hilfe',lauf.ohneVersuch==='',JSON.stringify(lauf.ohneVersuch));
 pruef('Die Aufforderung erscheint',/selber versuchen/.test(lauf.meldung),lauf.meldung);
 pruef('Die Hilfe trifft die Fehlerstelle',lauf.nachHilfe==='elle lè',lauf.nachHilfe);
 pruef('Die falsche Schreibung verschwindet',
   lauf.nachPruefung[3]==='nous commençons',lauf.nachPruefung[3]);
 pruef('Die richtigen bleiben stehen',lauf.nachPruefung[0]==='la rue',lauf.nachPruefung[0]);
 pruef('Jede Zeile zeigt die Lösung',lauf.loesungen===5,lauf.loesungen);
 pruef('Die Fallen sind markiert',lauf.fallen.join('|').indexOf('ç')>=0
   &&lauf.fallen.join('|').indexOf('ll')>=0,lauf.fallen.join(' '));
 pruef('Falsche und geholfene Wörter kommen wieder',lauf.wieder===2,
   lauf.wieder+' / '+lauf.klassen.join(' '));
 pruef('Der Ton steht nach der Prüfung bereit',lauf.ton===5,lauf.ton);
 pruef('Der Lernstand steht je Wort, nicht je Block',
   lauf.stand.split(',').length===5&&lauf.stand.indexOf('tafel-')<0,lauf.stand);
 pruef('Richtig hebt die Kiste, falsch senkt sie',lauf.standKiste==='1/0',lauf.standKiste);

 /* 5 Die Spielart steht im Startschirm zur Wahl und geht in den Lauf. */
 const wahl=await pg.evaluate(async()=>{
  S.lang='de';
  S.profiles=S.profiles.filter(x=>x.id!==TEST_PLAYER.id).concat([TEST_PLAYER]);
  window.saveProfiles=async()=>{};
  viewRunSetup(TEST_PLAYER,FRV_GAME);
  await new Promise(r=>setTimeout(r,80));
  /* Der Knopf traegt seit V168 die Marke «Neu» im Text. */
  const nurName=x=>x.textContent.trim().replace(t('neuMarke'),'').trim();
  const knopf=[...document.querySelectorAll('main .wahltabelle button')]
   .find(x=>nurName(x)===t('m_tafel'));
  const o={da:!!knopf,name:t('m_tafel'),
   arten:[...document.querySelectorAll('main .wahltabelle .wahlzeile')][0]
    ?[...document.querySelectorAll('main .wahltabelle .wahlzeile')][0].textContent:''};
  if(!knopf)return o;
  knopf.click();
  await new Promise(r=>setTimeout(r,80));
  o.gewaehlt=[...document.querySelectorAll('main .wahltabelle button')]
   .some(x=>nurName(x)===t('m_tafel')&&x.getAttribute('aria-pressed')==='true');
  /* Der Knopf «Los» wird abgefangen: der Lauf soll nicht starten. */
  const echt=window.startRun;let ue=null;window.startRun=x=>{ue=x;};
  const los=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()===t('start'));
  if(los)los.click();
  await new Promise(r=>setTimeout(r,80));
  window.startRun=echt;
  o.lauf=ue?ue.mode:null;o.ziel=ue?ue.target:null;
  return o;});
 pruef('Die Tafel steht im Startschirm zur Wahl',wahl.da,wahl.arten);
 pruef('Die Tafel laesst sich wählen',wahl.gewaehlt===true,String(wahl.gewaehlt));
 pruef('Der Lauf startet in der Tafel',wahl.lauf==='tafel',String(wahl.lauf));


 /* 6 Die Tafel steht auch bei einer einzelnen Einheit aus «dis donc!»
    zur Wahl. Dort ist nur etwa jede sechste Aufgabe eine
    Schreibaufgabe; eine zu kurze Probe liess die Spielart in der
    Hälfte der Fälle verschwinden (13.12.2026). */
 const voc=path.join(__dirname,'..','vocabulaire.json');
 if(fs.existsSync(voc)){
  const liste=JSON.parse(fs.readFileSync(voc,'utf8'));
  const dd=await pg.evaluate(async([v,runden])=>{
   S.lang='de';ddvAnmelden(v);
   S.profiles=S.profiles.filter(x=>x.id!==TEST_PLAYER.id).concat([TEST_PLAYER]);
   window.saveProfiles=async()=>{};
   const aus={};
   for(const id of ['dd7-2-1','dd8-1-1','dd9-2-1']){
    if(!mtopic(id)){aus[id]='fehlt';continue;}
    let treffer=0;
    for(let w=0;w<runden;w++){
     TAFEL_DA_CACHE.clear();
     viewRunSetup(TEST_PLAYER,FRV_GAME,{mode:'classic',diff:'medium',adaptive:true,
      topics:new Set([id]),year:null,minis:true});
     await new Promise(r=>setTimeout(r,40));
     const nur=x=>x.textContent.trim().replace(t('neuMarke'),'').trim();
     if([...document.querySelectorAll('main .wahltabelle button')]
        .some(x=>nur(x)===t('m_tafel')))treffer++;}
    aus[id]=treffer;}
   return aus;},[liste,6]);
  for(const id of Object.keys(dd))
   pruef('Die Tafel steht bei '+id+' jedesmal zur Wahl',dd[id]===6,String(dd[id]));
 }else pruef('Wortschatz für die dis-donc-Probe vorhanden',true,'übersprungen');

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
