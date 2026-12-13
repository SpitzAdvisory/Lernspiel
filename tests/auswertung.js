/* Die Auswertung der Schreibweise.

   Geprüft wird, was die Auswertung leisten muss: jeder Fehler landet in
   der richtigen Klasse, gerechnet wird aus den Laufprotokollen, und aus
   der häufigsten Klasse folgt die nächste Übung. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
/* Eigener Ordner: der Sammellauf bedient sich aus /tmp/claude-0/wtest. */
const D='/tmp/claude-0/auswtest';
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
 await pg.waitForFunction(()=>typeof fehlerArt==='function'&&typeof schreibBild==='function');

 /* ---------- 1 Die Fehlerarten ---------- */
 const r=await pg.evaluate(()=>{
  const a=[];const p=(n,ok,x)=>a.push([ok,n,x===undefined?'':String(x)]);
  const f=(soll,ist)=>fehlerArt(soll,ist);
  p('Fehlender Akzent',f('lève','leve')==='akzent',f('lève','leve'));
  p('Falscher Akzent',f('élève','èleve')==='akzent',f('élève','èleve'));
  p('Fehlende Cedille',f('commençons','commencons')==='cedille',f('commençons','commencons'));
  p('Fehlender Doppelbuchstabe',f('appelle','apele')==='doppel',f('appelle','apele'));
  p('Fehlende stumme Endung',f('grand','gran')==='stumm',f('grand','gran'));
  p('Zu viel am Schluss',f('ami','amis')==='stumm',f('ami','amis'));
  p('Fehlender Apostroph',f('s’appelle','sappelle')==='apostroph',f('s’appelle','sappelle'));
  p('Falscher Artikel',f('la porte','le porte')==='artikel',f('la porte','le porte'));
  p('Nach Gehör geschrieben',f('beaucoup','bocou')==='rest'||f('beaucoup','bocou')==='laut',
    f('beaucoup','bocou'));
  p('Ein ss nach Gehör',f('poisson','poison')==='doppel',f('poisson','poison'));
  p('Richtig gibt keine Art',f('la rue','la rue')===null,String(f('la rue','la rue')));
  p('Gross und klein zählt nicht',f('Paris','paris')===null,String(f('Paris','paris')));
  p('Der Rest bleibt Rest',f('fenêtre','table')==='rest',f('fenêtre','table'));
  /* Die Stelle einer Art. */
  const st=(w,art)=>tafelFallenArt(w,art).map(([x,y])=>w.slice(x,y)).join('|');
  p('Die Akzentstelle wird gefunden',st('lève','akzent')==='è',st('lève','akzent'));
  p('Die Cedillestelle wird gefunden',st('commençons','cedille')==='ç',st('commençons','cedille'));
  p('Beide Doppelbuchstaben werden markiert',st('appelle','doppel')==='pp|ll',st('appelle','doppel'));
  p('Nur die geübte Art wird markiert',st('commençons','akzent')==='',st('commençons','akzent'));
  p('Die Cedille gilt nicht als Akzent',st('ça','akzent')==='',st('ça','akzent'));
  p('Ein Wort ohne die Art passt nicht',tafelArtPasst('rue','akzent')===false);
  p('Ein Wort mit der Art passt',tafelArtPasst('lève','akzent')===true);
  p('Der Artikel wird als Art erkannt',tafelArtPasst('la porte','artikel')===true);
  return a;});
 for(const [ok,n,x] of r)pruef(n,ok,x);

 /* ---------- 2 Die Auswertung rechnet aus den Protokollen ---------- */
 const bild=await pg.evaluate(()=>{
  S.lang='de';
  const tafelZeile=(soll,ist,hilfen)=>({id:'w-'+soll,de:soll,soll,ist,
   hilfen:hilfen||0,richtig:soll===ist&&!hilfen});
  const log=(id,zeilen,wann)=>({id,version:3,app:'V166',game:{id:'fr-vocab',title:'Französisch'},
   mode:'tafel',difficulty:'medium',adaptive:true,aborted:false,started:wann,ended:wann,
   players:[{id:'kind',name:'Kind',score:0,answered:1,correct:0,accuracy:0,bestStreak:0}],
   answers:[{itemId:'tafel-'+id,type:'tafel',player:'kind',correct:false,
    expected:zeilen.map(z=>z.soll).join(', '),given:zeilen.map(z=>z.ist).join(', '),
    tafel:zeilen}]});
  S.logMap={
   'a.json':log('a',[tafelZeile('lève','leve'),tafelZeile('élève','eleve'),
     tafelZeile('la rue','la rue'),tafelZeile('grand','gran'),
     tafelZeile('appelle','appelle')],'2026-12-10T10:00:00.000Z'),
   'b.json':log('b',[tafelZeile('très','tres'),tafelZeile('commençons','commencons'),
     tafelZeile('la porte','la porte'),tafelZeile('le livre','le livre'),
     tafelZeile('frère','frere')],'2026-12-11T10:00:00.000Z')};
  const o=schreibBild('kind',null,100);
  return {zahl:o.zahl,falsch:o.falsch,klassen:o.klassen,schwaeche:o.schwaeche,
   rang:o.rang,hart:o.hart.map(x=>x.soll)};});
 pruef('Zehn Wörter aus zwei Protokollen',bild.zahl===10,bild.zahl);
 pruef('Sechs davon sassen nicht',bild.falsch===6,bild.falsch);
 pruef('Vier Akzentfehler',bild.klassen.akzent===4,JSON.stringify(bild.klassen));
 pruef('Eine Cedille',bild.klassen.cedille===1,bild.klassen.cedille);
 pruef('Eine stumme Endung',bild.klassen.stumm===1,bild.klassen.stumm);
 pruef('Die Schwäche sind die Akzente',bild.schwaeche==='akzent',bild.schwaeche);
 pruef('Die Rangliste steht nach Häufigkeit',
   bild.rang[0][0]==='akzent'&&bild.rang[0][1]===4,JSON.stringify(bild.rang));
 pruef('Die richtigen Wörter stehen nicht in der Liste',
   bild.hart.indexOf('la rue')<0&&bild.hart.indexOf('le livre')<0,bild.hart.join(' '));

 /* ---------- 3 Ein Wort mit Hilfe gilt als unsicher ---------- */
 const hilfe=await pg.evaluate(()=>{
  const z=[{id:'w1',de:'sie hebt',soll:'elle lève',ist:'elle lève',hilfen:1,richtig:false}];
  S.logMap={'c.json':{id:'c',version:3,game:{id:'fr-vocab',title:'F'},mode:'tafel',
   difficulty:'medium',started:'2026-12-12T10:00:00.000Z',
   players:[{id:'kind',name:'Kind'}],
   answers:[{itemId:'t',type:'tafel',player:'kind',correct:false,tafel:z}]}};
  const o=schreibBild('kind',null,100);
  return {falsch:o.falsch,art:o.hart.length?o.hart[0].art:null};});
 pruef('Ein Wort mit Hilfe zählt als unsicher',hilfe.falsch===1,hilfe.falsch);
 pruef('Die Hilfe bekommt eine eigene Klasse',hilfe.art==='hilfe',String(hilfe.art));

 /* ---------- 4 Zu wenig Daten ---------- */
 const leer=await pg.evaluate(()=>{S.logMap={};const o=schreibBild('kind',null,100);
  return {zahl:o.zahl,schwaeche:o.schwaeche};});
 pruef('Ohne Protokoll ist die Auswertung leer',leer.zahl===0&&leer.schwaeche===null,
   JSON.stringify(leer));

 /* ---------- 5 Der Fokuslauf zieht die geübte Stelle ---------- */
 const fokus=await pg.evaluate(async()=>{
  S.lang='de';
  S.profiles=S.profiles.filter(x=>x.id!==TEST_PLAYER.id).concat([TEST_PLAYER]);
  window.saveProfiles=async()=>{};
  await startRun({players:[TEST_PLAYER],game:FRV_GAME,mode:'tafel',diff:'medium',
   adaptive:true,topics:null,minis:false,fokus:'akzent'});
  await new Promise(r=>setTimeout(r,500));
  const R=S.run;
  const teile=(R.cur&&R.cur.item&&R.cur.item.teile)||[];
  return {ziel:R.target,fokus:R.fokus,art:R.cur&&R.cur.item&&R.cur.item.type,
   woerter:teile.map(x=>x.fr),
   mit:teile.filter(x=>tafelArtPasst(x.fr,'akzent')).length,
   marken:document.querySelectorAll('.tafelmarke .mk.heiss').length};});
 pruef('Der Fokuslauf dauert vier Tafeln',fokus.ziel===4,fokus.ziel);
 pruef('Der Fokus steht im Durchgang',fokus.fokus==='akzent',String(fokus.fokus));
 pruef('Die Tafel kommt',fokus.art==='tafel',String(fokus.art));
 pruef('Die meisten Wörter tragen die geübte Stelle',fokus.mit>=3,
   fokus.mit+' von '+fokus.woerter.length+': '+fokus.woerter.join(', '));
 pruef('Die Stelle ist von Anfang an markiert',fokus.marken>0,fokus.marken);

 /* ---------- 6 Die Seite steht und zeigt den Plan ---------- */
 const seite=await pg.evaluate(async()=>{
  S.lang='de';
  const tafelZeile=(soll,ist)=>({id:'w-'+soll,de:soll,soll,ist,hilfen:0,richtig:soll===ist});
  const zeilen=[];
  for(const [s,i] of [['lève','leve'],['élève','eleve'],['très','tres'],
   ['frère','frere'],['la rue','la rue'],['grand','gran'],
   ['appelle','apele'],['le livre','le livre'],['la porte','la porte'],
   ['commençons','commencons'],['midi','midi'],['lundi','lundi'],
   ['mardi','mardi'],['jeudi','jeudi'],['samedi','samedi'],
   ['avril','avril'],['juin','juin'],['août','aout'],['mai','mai'],['mars','mars']])
   zeilen.push(tafelZeile(s,i));
  S.logMap={'d.json':{id:'d',version:3,game:{id:'fr-vocab',title:'F'},mode:'tafel',
   difficulty:'medium',started:'2026-12-12T11:00:00.000Z',
   players:[{id:TEST_PLAYER.id,name:TEST_PLAYER.name}],
   answers:[{itemId:'t',type:'tafel',player:TEST_PLAYER.id,correct:false,tafel:zeilen}]}};
  viewSchreibbild(TEST_PLAYER,FRV_GAME,{});
  await new Promise(r=>setTimeout(r,120));
  const txt=document.querySelector('main').textContent;
  return {balken:document.querySelectorAll('.balkenzeile').length,
   hart:document.querySelectorAll('.hartliste li').length,
   fallen:document.querySelectorAll('.hartliste .falle').length,
   plan:/Akzente/.test(txt)&&/Tafel zieht jetzt/.test(txt),
   knopf:[...document.querySelectorAll('button')].some(x=>x.textContent.trim()===t('ausw_uebung')),
   zahl:/20 geschriebene Wörter/.test(txt),txt:txt.slice(0,0)};});
 pruef('Je Fehlerart ein Balken',seite.balken>=3,seite.balken);
 pruef('Fünf hartnäckige Wörter',seite.hart===5,seite.hart);
 pruef('Die Falle ist im Wort markiert',seite.fallen>0,seite.fallen);
 pruef('Die Zahl der Wörter steht da',seite.zahl===true,String(seite.zahl));
 pruef('Der Plan nennt die Schwäche',seite.plan===true,String(seite.plan));
 pruef('Der Übungsknopf steht da',seite.knopf===true,String(seite.knopf));

 pruef('Keine Seitenfehler',perr.length===0,perr.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
