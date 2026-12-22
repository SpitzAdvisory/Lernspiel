/* Das Spiel «Die Erde: Gestalt und Orientierung».

   Es gehoert zur Pruefung vom 8. Januar 2027 und bildet die zehn
   Lernziele der Arbeitsblaetter 6 bis 9 ab. Geprueft werden hier die
   Projektion der Weltkarte, die Rechnung auf der Schweizkarte, die
   Schreibweise der Koordinaten, die Zeitrechnung, die Aufgaben aller
   Themen auf allen fuenf Stufen, der Anteil der Repetition und die
   Gewichtung der Luecken.

   Die Kartenpakete liegen im Betrieb neben der App in der Ablage und
   nicht im Projekt. Fuer diese Pruefung liegen darum in `tests/maps`
   zwei beschnittene Pakete: dieselben Objekte mit denselben Punkten,
   ohne die Umrisse. Die gespeicherten Punkte sind echt, sonst wuerde
   der Vergleich mit der gerechneten Lage nichts aussagen. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
const KARTEN=path.join(__dirname,'maps');
const srv=http.createServer((q,s)=>{
 const u=decodeURIComponent(q.url).split('?')[0];
 /* Die Karten kommen aus dem Pruefordner, alles andere aus dem Webordner. */
 const f=/^\/maps\//.test(u)?path.join(KARTEN,path.basename(u))
  :path.join(D,u==='/'?'app.html':u);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':/\.json$/.test(f)?'application/json':'text/html'});
 s.end(fs.readFileSync(f));}).listen(0);
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':JSON.stringify(x)]);
(async()=>{
 const b=await chromium.launch();
 const pg=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof RZT!=='undefined'&&typeof eqeLL==='function');

 const geladen=await pg.evaluate(async()=>{
  S.lang='de';
  for(const id of ['world','ch']){
   const P=await (await fetch('maps/'+id+'.json')).json();
   P.byId={};
   for(const L of P.layers)for(const f of L.f){f.layer=L.id;f.kind=L.kind;P.byId[f.id]=f;}
   PACKS[id]=P;}
  return Object.keys(PACKS).length;});
 pruef('Beide Kartenpakete geladen',geladen>=2,geladen);

 /* ---- Die Projektion der Weltkarte ---- */
 const proj=await pg.evaluate(()=>{
  let zur=0;
  for(let bb=-80;bb<=80;bb+=5)for(let l=-180;l<=180;l+=10){
   const xy=eqeXY(bb,l);const ll=eqeLL(xy[0],xy[1]);
   zur=Math.max(zur,Math.abs(ll[0]-bb),Math.abs(ll[1]-l));}
  /* Vier Staedte mit bekannten Koordinaten gegen ihren gespeicherten Punkt. */
  const probe=[['cities:beijing-cn',39.9042,116.4074],['cities:tokyo-jp',35.6895,139.6917],
   ['cities:bern-ch',46.9480,7.4474],['cities:london-gb',51.5072,-0.1276]];
  const feh=[];const fehlt=[];
  for(const [id,lat,lon] of probe){
   const f=PACKS.world.byId[id];
   if(!f){fehlt.push(id);continue;}
   const xy=eqeXY(lat,lon);
   feh.push(+Math.hypot(xy[0]-f.x,xy[1]-f.y).toFixed(2));}
  return {zur,feh,fehlt,maxPx:feh.length?Math.max(...feh):null};});
 pruef('Hin- und Rückrechnung schliesst',proj.zur<1e-8,proj.zur);
 pruef('Alle vier Probestädte im Paket',proj.fehlt.length===0,proj.fehlt);
 pruef('Gerechnete Lage trifft den gespeicherten Punkt',proj.maxPx!==null&&proj.maxPx<2,proj.feh);

 /* ---- Die Schweizkarte ---- */
 const ch=await pg.evaluate(()=>{
  const ok=chKal(PACKS.ch);
  const sg=PACKS.ch.byId['cities:Q25607'];
  const ll=(ok&&sg)?kartenOrt(PACKS.ch,sg.x,sg.y):null;
  const zurueck=ll?ortKarte(PACKS.ch,ll[0],ll[1]):null;
  return {ok,ll:ll&&[+ll[0].toFixed(4),+ll[1].toFixed(4)],
   rueck:zurueck&&[+zurueck[0].toFixed(1),+zurueck[1].toFixed(1)],
   punkt:sg&&[sg.x,sg.y],genau:kartenGenau(PACKS.ch)};});
 pruef('Schweizkarte kalibriert',ch.ok===true);
 pruef('St. Gallen auf eine Bogenminute genau',!!ch.ll&&
  Math.abs(ch.ll[0]-47.4245)<0.02&&Math.abs(ch.ll[1]-9.3767)<0.02,ch.ll);
 pruef('Rückrechnung trifft denselben Punkt',!!ch.rueck&&!!ch.punkt&&
  Math.abs(ch.rueck[0]-ch.punkt[0])<0.5&&Math.abs(ch.rueck[1]-ch.punkt[1])<0.5,[ch.rueck,ch.punkt]);
 pruef('Genauigkeit wird genannt',ch.genau>0&&ch.genau<0.05,ch.genau);

 /* ---- Die Schreibweise der Koordinaten ---- */
 const txt=await pg.evaluate(()=>({
  min:ortText(47.4,9.4,true),ganz:ortText(-33.9,151.2,false),
  l1:gradLesen('47','b'),l2:gradLesen('200 N','b'),
  l3:gradLesen('47° 24′ N','b'),l4:gradLesen('9 E','l'),
  l5:gradLesen('9 N','l')}));
 /* Die Schreibweise haelt Zahl und Zeichen mit einem festen Leerzeichen
    zusammen, damit kein Umbruch dazwischen faellt. */
 pruef('Bogenminuten in der Schreibweise',/47° 24′ N/.test(txt.min.replace(/\u00a0/g,' ')),txt.min);
 pruef('Südbreite und Ostlänge',/S/.test(txt.ganz)&&/E/.test(txt.ganz),txt.ganz);
 pruef('Fehlende Himmelsrichtung wird bemängelt',txt.l1&&txt.l1.fehler==='richtung',txt.l1);
 pruef('Breite über 90 wird bemängelt',txt.l2&&txt.l2.fehler==='bereich',txt.l2);
 pruef('Bogenminuten werden gelesen',txt.l3&&Math.abs(txt.l3.wert-47.4)<0.01,txt.l3);
 pruef('Länge ohne Gradzeichen wird gelesen',txt.l4&&Math.abs(txt.l4.wert-9)<1e-9,txt.l4);
 pruef('Nord bei einer Länge wird bemängelt',txt.l5&&!!txt.l5.fehler,txt.l5);

 /* ---- Die Zeitrechnung ---- */
 const z=await pg.evaluate(()=>({
  vor:rzSchieben(23,30,2),zurueck:rzSchieben(0,30,-2),
  utc:[rzUtc(0),rzUtc(5.5),rzUtc(-8)],
  aequ:rzTagLaenge(0,23.44),nord:rzTagLaenge(60,23.44),sued:rzTagLaenge(-60,23.44),
  polartag:rzTagLaenge(70,23.44),polarnacht:rzTagLaenge(70,-23.44),
  gleiche:rzTagLaenge(47,0),uhr:rzUhr(7,5)}));
 pruef('Über Mitternacht vorwärts',z.vor.h===1&&z.vor.m===30&&z.vor.tag===1,z.vor);
 pruef('Über Mitternacht rückwärts',z.zurueck.h===22&&z.zurueck.m===30&&z.zurueck.tag===-1,z.zurueck);
 pruef('Halbe Zonen werden geschrieben',z.utc[1]==='UTC +5:30',z.utc);
 pruef('Uhrzeit zweistellig',z.uhr==='07:05',z.uhr);
 pruef('Äquator rund zwölf Stunden',Math.abs(z.aequ-12)<0.01,z.aequ);
 pruef('Tagundnachtgleiche überall zwölf',Math.abs(z.gleiche-12)<0.01,z.gleiche);
 pruef('Nord und Süd ergänzen sich zu 24',Math.abs(z.nord+z.sued-24)<0.01,[z.nord,z.sued]);
 pruef('Polartag',z.polartag===24,z.polartag);
 pruef('Polarnacht',z.polarnacht===0,z.polarnacht);

 /* ---- Alle Themen, alle Stufen ---- */
 const alle=await pg.evaluate(()=>{
  const o={n:RZT.length,fehler:[],arten:{},ohneTipp:[],ohneLoesung:[]};
  for(const tp of RZT)for(let lv=1;lv<=5;lv++)for(let k=0;k<20;k++){
   let it=null;
   try{it=tp.g(lv,{});}catch(e){o.fehler.push(tp.id+' lv'+lv+': '+e.message);continue;}
   if(!it){o.fehler.push(tp.id+' lv'+lv+': leer');continue;}
   o.arten[it.type]=(o.arten[it.type]||0)+1;
   if(!it.hints||!it.hints.length)o.ohneTipp.push(tp.id+' lv'+lv);
   if(!it.explanation)o.ohneLoesung.push(tp.id+' lv'+lv);
   if(it.type==='single'){
    if(!Array.isArray(it.options)||it.options.length<2)o.fehler.push(tp.id+': zu wenig Optionen');
    else{
     if(new Set(it.options).size!==it.options.length)o.fehler.push(tp.id+': doppelte Option');
     if(!it.options[it.correct[0]])o.fehler.push(tp.id+': keine Lösung');}}
   if(it.type==='input'&&!it.answer&&typeof it.pruefe!=='function')o.fehler.push(tp.id+': keine Antwort');
   if(it.type==='map'&&it.map.task==='koord'&&
    (typeof it.map.lat!=='number'||typeof it.map.lon!=='number'||!it.map.tol))
    o.fehler.push(tp.id+': Koordinatenaufgabe unvollständig');
   if(it.type==='map'&&it.map.task!=='koord'&&!PACKS[it.map.pack].byId[it.map.target])
    o.fehler.push(tp.id+': Kartenaufgabe ohne Ziel');}
  return o;});
 pruef('Vierzehn Themen',alle.n===14,alle.n);
 pruef('Keine fehlerhafte Aufgabe',alle.fehler.length===0,alle.fehler.slice(0,6));
 pruef('Jede Aufgabe hat einen Tipp',alle.ohneTipp.length===0,alle.ohneTipp.slice(0,6));
 pruef('Jede Aufgabe hat eine Lösung',alle.ohneLoesung.length===0,alle.ohneLoesung.slice(0,6));
 pruef('Eingabeaufgaben kommen vor',(alle.arten.input||0)>0,alle.arten);
 pruef('Kartenaufgaben kommen vor',(alle.arten.map||0)>0,alle.arten);

 /* ---- Die zehn Lernziele ---- */
 const lz=await pg.evaluate(()=>{const h={};for(const tp of RZT)if(tp.lz)h[tp.lz]=tp.id;return h;});
 let lzFehlt=[];
 for(let i=1;i<=10;i++)if(!lz[i])lzFehlt.push(i);
 pruef('Jedes der zehn Lernziele hat sein Thema',lzFehlt.length===0,lzFehlt.length?lzFehlt:lz);

 /* ---- Repetition und Gewichtung ---- */
 const rep=await pg.evaluate(()=>{
  const tp=mtopic('rz-gradnetz');const n=6000;let r=0;
  for(let k=0;k<n;k++)if(/Repetition/.test(tp.g(3,{}).prompt))r++;
  const sel=mtopic('rz-repetition');let s=0;
  for(let k=0;k<300;k++)if(/Repetition/.test(sel.g(3,{}).prompt))s++;
  const g={};for(const id of RZ_GAME.gen.topics){const x=mtopic(id);g[id]=(x&&x.gewicht)||1;}
  return {anteil:+(r/n).toFixed(3),imRep:s,g};});
 pruef('Repetition rund ein Zehntel',rep.anteil>0.07&&rep.anteil<0.13,rep.anteil);
 pruef('Die Repetition wiederholt sich nicht selbst',rep.imRep===300,rep.imRep);
 pruef('Die Lücken wiegen schwerer',rep.g['rz-koord-lesen']===3&&rep.g['rz-zeitzonen']===3&&
  rep.g['rz-wendekreise']===3&&rep.g['rz-gradnetz']===1,rep.g);

 /* ---- Die eigene Prüfung der Koordinateneingabe ---- */
 const e=await pg.evaluate(()=>{
  const tp=mtopic('rz-koord-lesen');let it=null;
  for(let k=0;k<120&&!it;k++){const x=tp.g(4,{});if(typeof x.pruefe==='function')it=x;}
  if(!it)return null;
  const soll=it.answer;
  return {soll,genau:it.pruefe(soll),ohneGrad:it.pruefe(soll.replace(/°/g,'')),
   vertauscht:it.pruefe(soll.split(' / ').reverse().join(' / ')),
   ohneRichtung:it.pruefe(soll.replace(/[NSEW]/g,'')),leer:it.pruefe('')};});
 pruef('Die Eingabeprüfung kommt vor',!!e);
 if(e){
  pruef('Die genaue Eingabe gilt',e.genau===true,e.soll);
  pruef('Ohne Gradzeichen gilt sie auch',e.ohneGrad===true,e.soll);
  pruef('Vertauscht gilt sie nicht',e.vertauscht===false,e.soll);
  pruef('Ohne Himmelsrichtung gilt sie nicht',e.ohneRichtung===false,e.soll);
  pruef('Leer gilt sie nicht',e.leer===false);}

 /* ---- Das Spiel ---- */
 const sp=await pg.evaluate(()=>({
  bereich:SPIEL_BEREICH['rz-erde'],packs:RZ_GAME.packs,
  titel:RZ_GAME.title,themen:RZ_GAME.gen.topics.length,
  inListe:!!spielAusId('rz-erde')}));
 pruef('Das Spiel liegt unter Raum und Zeit',sp.bereich==='rz',sp.bereich);
 pruef('Das Spiel nennt seine Karten',Array.isArray(sp.packs)&&sp.packs.indexOf('world')>=0,sp.packs);
 pruef('Das Spiel hat einen Titel',typeof sp.titel==='string'&&sp.titel.length>3,sp.titel);
 pruef('Alle Themen stehen im Spiel',sp.themen===14,sp.themen);
 pruef('Das Spiel ist über seine Kennung zu finden',sp.inListe===true);

 /* ---- Das Gradnetz in der Zeichnung ---- */
 const netz=await pg.evaluate(()=>{
  const mv=mapView(PACKS.world,{faint:true,gitter:true});
  const svg=mv.el.querySelector('svg');
  const ohne=mapView(PACKS.world,{faint:true});
  return {linien:svg.querySelectorAll('path.m-gitter').length,
   schrift:svg.querySelectorAll('text.m-gt').length,
   wichtig:svg.querySelectorAll('path.m-gitter.wichtig').length,
   ohne:ohne.el.querySelectorAll('path.m-gitter').length};});
 pruef('Das Gradnetz wird gezeichnet',netz.linien>20,netz.linien);
 pruef('Das Gradnetz ist beschriftet',netz.schrift>4,netz.schrift);
 pruef('Äquator und Nullmeridian stehen hervor',netz.wichtig>=2,netz.wichtig);
 pruef('Ohne Schalter kein Gradnetz',netz.ohne===0,netz.ohne);

 pruef('Keine Seitenfehler',perr.length===0,perr.slice(0,3));
 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x&&x!=='""'?'  ['+x+']':''));}
 console.log((aus.length-schlecht)+'/'+aus.length+' Prüfungen bestanden');
 process.exit(schlecht?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
