/* dis donc! 7: die Aufgabenformen der Plattform, alle sechs Unités.

   Die Erfassung der Plattform fuehrt fuenf Aufgabenformen; vier davon
   kennt die Anzeige als Fragetyp (order, input, single, multi). Je
   Unité vier Themen, also 24.

   Diese Datei liest die Antwort nicht ab, sondern rechnet sie aus dem
   angezeigten Satz nach: Subjekt und Zeitangabe bestimmen die Person,
   das Nomen bestimmt Geschlecht und Zahl, und daraus muss dieselbe
   Form fallen, die das Spiel als richtig fuehrt. Eine Liste, die man
   gegen sich selbst haelt, prueft nichts.

   Dazu die Form: eigene Saetze, keine fremden. Der Wortlaut des
   Verlags liegt im Repository, nicht in index.html. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/ddftest';
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 const srv=http.createServer((q,r)=>{try{r.writeHead(200);
  r.end(fs.readFileSync(path.join(D,q.url==='/'?'app.html':q.url.slice(1))));}
  catch(e){r.writeHead(404);r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,120)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForTimeout(400);

 const r=await pg.evaluate(()=>{
  const o={fehlt:[],daten:[],formen:[],wahl:[],aussagen:[],folge:[],schrift:[],
           elision:[],sprache:[],typen:{},stufen:{},themen:0};
  const GROSS=s=>s[0].toUpperCase()+s.slice(1);
  S.lang='de';                      /* der Hinweis haengt an der Sprache */

  /* ---- die Hinweise muessen eindeutig sein: steht dieselbe Glosse
         zweimal in einer Tafel, laesst sich die Aufgabe nicht loesen ---- */
  const tafeln={DD7V,DD7ERS,DD7AVS,DD7U2ADJ,DD7U3INF,DD7U3ZIEL,DD7U4A,DD7U4E,
                DD7U5IMPER,DD7U5UNREG,DD7U6ADJ,DD7U6VOR};
  for(const name in tafeln)for(const sp of [0,1,2,3,4,5]){
   const sp1=tafeln[name].map(z=>z[sp]).filter(x=>typeof x==='string');
   if(sp1.length===tafeln[name].length&&new Set(sp1).size!==sp1.length){
    const doppelt=sp1.filter((x,i)=>sp1.indexOf(x)!==i);
    o.daten.push(name+' Spalte '+sp+' doppelt: '+[...new Set(doppelt)].join(', '));}}

  /* ---- 24 Themen, vier je Unité ---- */
  for(const p of DD7U)for(const f of ['folge','lueck','wahl','aussage']){
   const id='dd7-u'+p.u+'-'+f;
   if(!DD7.includes(id))o.fehlt.push('DD7 ohne '+id);
   const tp=FRG.find(t=>t.id===id);
   if(!tp){o.fehlt.push('FRG ohne '+id);continue;}
   o.themen++;
   if(!tp.n.every(n=>n.includes(String(p.u))))o.fehlt.push(id+': Name ohne Nummer der Unité');
   if(tp.n.length!==3||tp.c.length!==3)o.fehlt.push(id+': nicht drei Sprachen');}

  /* ---- Elision bei «je» ---- */
  if(ddGapSatz('je','ai',' un test.')!=='j’______ un test.')o.elision.push('je+ai: '+ddGapSatz('je','ai',' un test.'));
  if(ddGapSatz('je','cherche',' la clé.')!=='je ______ la clé.')o.elision.push('je+cherche');
  if(ddGapSatz('nous','avons',' faim.')!=='nous ______ faim.')o.elision.push('nous+avons');

  /* ---- Angleichung und Frageform rechnen ---- */
  if(ddAdj('grand','f',1)!=='grande')o.daten.push('ddAdj grand f1: '+ddAdj('grand','f',1));
  if(ddAdj('grand','m',2)!=='grands')o.daten.push('ddAdj grand m2');
  if(ddAdj('calme','f',2)!=='calmes')o.daten.push('ddAdj calme f2: '+ddAdj('calme','f',2));
  if(ddFrage('il','vient')!=='Est-ce qu’il vient?')o.daten.push('ddFrage il: '+ddFrage('il','vient'));
  if(ddFrage('tu','viens')!=='Est-ce que tu viens?')o.daten.push('ddFrage tu: '+ddFrage('tu','viens'));
  if(ddFrage('on','a assez')!=='Est-ce qu’on a assez?')o.daten.push('ddFrage on: '+ddFrage('on','a assez'));
  if(ddImper('écouter',0)!=='écoute')o.daten.push('ddImper tu: '+ddImper('écouter',0));
  if(ddImper('écouter',1)!=='écoutons')o.daten.push('ddImper nous');
  if(ddPcEtre('allé','f',1)!=='allée')o.daten.push('ddPcEtre f1: '+ddPcEtre('allé','f',1));
  if(ddPcEtre('allé','f',2)!=='allées')o.daten.push('ddPcEtre f2');
  if(ddPcEtre('allé','m',2)!=='allés')o.daten.push('ddPcEtre m2');

  /* ---- die Pakete selbst ---- */
  const proben=['une histoire','la colocation','un internat','la récréation',
                'le colocataire','un apprentissage','la tablette numérique'];
  for(const p of DD7U){
   const U='U'+p.u+': ';
   for(const g of p.folge3){
    if(g.length!==3)o.folge.push(U+'nicht drei Teile: '+g[0]);
    if(new Set(g).size!==g.length)o.folge.push(U+'doppelter Satz: '+g[0]);}
   for(const g of p.folge4){
    if(g.length!==4)o.folge.push(U+'nicht vier Teile: '+g[0]);
    if(new Set(g).size!==g.length)o.folge.push(U+'doppelter Satz: '+g[0]);}
   if(p.folge3.length<10)o.folge.push(U+'nur '+p.folge3.length+' Geschichten');
   if(new Set(p.folge3.map(g=>g.join('|'))).size!==p.folge3.length)o.folge.push(U+'doppelte Geschichte');
   if(p.wahl.length<12)o.wahl.push(U+'nur '+p.wahl.length+' Auswahlsätze');
   for(const w of p.wahl){
    if(w[2].includes(w[1]))o.wahl.push(U+'richtig auch falsch: '+w[1]);
    if(new Set(w[2]).size!==w[2].length)o.wahl.push(U+'doppelter Ablenker: '+w[0]);
    if(w[2].length!==3)o.wahl.push(U+'nicht drei Ablenker: '+w[0]);
    if(!w[0].includes('______'))o.wahl.push(U+'ohne Lücke: '+w[0]);}
   if(new Set(p.wahl.map(w=>w[0])).size!==p.wahl.length)o.wahl.push(U+'doppelter Auswahlsatz');
   if(p.texte.length<5)o.aussagen.push(U+'nur '+p.texte.length+' Texte');
   for(const t of p.texte){
    const ok=t[1].filter(a=>a[3]===1).length;
    if(ok!==2)o.aussagen.push(U+t[0].slice(0,26)+': '+ok+' richtige');
    if(t[1].length!==4)o.aussagen.push(U+t[0].slice(0,26)+': '+t[1].length+' Aussagen');
    for(const a of t[1]){
     for(let k=0;k<3;k++)if(!a[k]||!String(a[k]).trim())o.aussagen.push(U+'leere Sprache '+k);
     if(a[3]!==0&&a[3]!==1)o.aussagen.push(U+'Markierung ist nicht 0 oder 1');}
    if(new Set(t[1].map(a=>a[0])).size!==4)o.aussagen.push(U+'doppelte Aussage');}
   if(new Set(p.texte.map(t=>t[0])).size!==p.texte.length)o.aussagen.push(U+'doppelter Text');
   /* Typografie und die Grenze zum Verlagswortschatz */
   const texte=[].concat(p.folge3.flat(),p.folge4.flat(),
    p.wahl.map(w=>[w[0],w[1]].concat(w[2])).flat(),
    p.texte.map(t=>[t[0]].concat(t[1].map(a=>a.slice(0,3)).flat())).flat(),
    [p.woerter]);
   for(const s of texte){
    if(/'/.test(s))o.schrift.push(U+'gerader Apostroph: '+s);
    if(/ß/.test(s))o.schrift.push(U+'scharfes s: '+s);
    if(/[„“]/.test(s))o.schrift.push(U+'deutsche Anführungszeichen: '+s);
    for(const q of proben)if(s.includes(q))o.schrift.push(U+'Verlagseintrag: '+q);}}

  /* ---- die Antwort aus dem Satz nachrechnen ---- */
  const person=satz=>{
   const m=satz.match(/^(.*?)\s?______/);if(!m)return null;
   const s=m[1]==='j’'?'je':m[1];
   const i=DD7SUBJ.findIndex(x=>x[0]===s);
   return {name:s,i};};
  const cue=frage=>frage.split(/[:：]\s*/).pop().replace(/\s*\((tu|nous|vous)\)\s*$/,'').trim();
  const findAdj=(tab,c)=>tab.find(a=>a[0]===c||a[1]===c||a[2]===c);
  const nomen=(tab,satz)=>{
   const m=satz.match(/^(.+?) (?:est|sont) ______\.$/);if(!m)return null;
   return tab.find(n=>n[0]===m[1]);};

  const pruefLueck=(p,it)=>{
   const teile=it.prompt.split('\n'), frage=teile[0], satz=teile[1];
   const c=cue(frage), per=person(satz);
   const soll=(x)=>x===it.answer?null:('U'+p.u+' «'+satz+'» → '+it.answer+' statt '+x);
   if(p.u===1){
    if(/tous les matins\.$/.test(satz)){
     if(!per||per.i<0)return 'U1 Subjekt unbekannt: '+satz;
     const v=DD7V.find(v=>v[0]===c||v[1]===c||v[2]===c);
     if(!v)return 'U1 Verb nicht in DD7V: '+c;
     return soll(dd7Form(v[0],per.i));}
    const e=DD7ERS.find(e=>satz.endsWith(e[1]));
    if(e){if(!per||per.i<0)return 'U1 Subjekt unbekannt: '+satz;
     return soll(ddErForm(e[0],per.i));}
    const a=DD7AVS.find(a=>satz.endsWith(a[0]));
    if(a){if(!per||per.i<0)return 'U1 Subjekt unbekannt: '+satz;
     return soll(DD7AV[per.i]);}
    return 'U1 Satz nicht zugeordnet: '+satz;}
   if(p.u===2){
    const n=nomen(DD7U2N,satz);
    if(n){const a=findAdj(DD7U2ADJ,c);
     if(!a)return 'U2 Adjektiv unbekannt: '+c;
     return soll(ddAdj(a[0],n[1],n[2]));}
    if(DD7U2ETRE.some(e=>satz.endsWith(e[0]))){
     if(!per||per.i<0)return 'U2 Subjekt unbekannt: '+satz;
     return soll(DD7ETRE[per.i]);}
    if(DD7U2FAIRE.some(e=>satz.endsWith(e[0]))){
     if(!per||per.i<0)return 'U2 Subjekt unbekannt: '+satz;
     return soll(DD7FAIRE[per.i]);}
    return 'U2 Satz nicht zugeordnet: '+satz;}
   if(p.u===3){
    const m=satz.match(/^(à|de) \+ (.+) = ______$/);
    if(m){const cc=DD7U3PREP.find(x=>x[0]===m[1]&&x[1]===m[2]);
     if(!cc)return 'U3 Verbindung unbekannt: '+satz;
     return soll(cc[2]);}
    const v=DD7U3INF.find(v=>satz.endsWith(v[1]+' demain.'));
    if(v){if(!per||per.i<0)return 'U3 Subjekt unbekannt: '+satz;
     return soll(DD7ALLER[per.i]+' '+v[0]);}
    if(DD7U3ZIEL.some(z=>satz.endsWith(z[0]))){
     if(!per||per.i<0)return 'U3 Subjekt unbekannt: '+satz;
     return soll(DD7ALLER[per.i]);}
    return 'U3 Satz nicht zugeordnet: '+satz;}
   if(p.u===4){
    const a=DD7U4A.find(v=>satz.endsWith(v[2]+'.'));
    if(a){if(!per||per.i<0)return 'U4 Subjekt unbekannt: '+satz;
     return soll(DD7AV[per.i]+' '+a[1]);}
    const e=DD7U4E.find(v=>satz.endsWith(v[2]+'.'));
    if(e){const m=satz.match(/^(.+?) ______/);
     const k=DD7U4SUBJ.findIndex(s=>s[0]===m[1]);
     if(k<0)return 'U4 Subjekt unbekannt: '+satz;
     const s=DD7U4SUBJ[k];
     return soll(DD7U4ETRE[k]+' '+ddPcEtre(e[1],s[1],s[2]));}
    return 'U4 Satz nicht zugeordnet: '+satz;}
   if(p.u===5){
    if(satz==='______'){
     const m=frage.match(/«(.+?)\.»/);
     if(!m)return 'U5 Aussage nicht gefunden: '+frage;
     const q=DD7U5Q.find(q=>(q[0]+' '+q[1]).toLowerCase()===m[1].toLowerCase());
     if(!q)return 'U5 Aussage nicht in der Tafel: '+m[1];
     return soll(ddFrage(q[0],q[1]));}
    const pm=frage.match(/\((tu|nous|vous)\)\s*$/);
    if(!pm)return 'U5 Person nicht genannt: '+frage;
    const k=DD7IMPP.findIndex(x=>x[0]===pm[1]);
    if(satz==='______ tout de suite!'){
     const v=DD7U5UNREG.find(v=>v[0]===c||v[4]===c||v[5]===c);
     if(!v)return 'U5 Verb nicht in der Tafel: '+c;
     return soll(GROSS(v[1+k]));}
    const v=DD7U5IMPER.find(v=>satz==='______'+v[1]+'!');
    if(!v)return 'U5 Satz nicht zugeordnet: '+satz;
    return soll(GROSS(ddImper(v[0],k)));}
   if(p.u===6){
    const n=nomen(DD7U6N,satz);
    if(n){const a=findAdj(DD7U6ADJ,c);
     if(!a)return 'U6 Adjektiv unbekannt: '+c;
     return soll(ddAdj(a[0],n[1],n[2]));}
    const m=satz.match(/^(\S+) ______ (.+)\.$/);
    if(m){const nn=DD7U6N.find(x=>x[0]===m[1]+' '+m[2]);
     if(!nn)return 'U6 Nomen unbekannt: '+satz;
     const v=DD7U6VOR.find(v=>v[0]===c||v[4]===c||v[5]===c);
     if(!v)return 'U6 Adjektiv nicht in der Tafel: '+c;
     const k=(nn[1]==='f'?1:0)+(nn[2]===2?2:0);
     return soll(v[k]);}
    return 'U6 Satz nicht zugeordnet: '+satz;}
   return 'Unité ohne Prüfung: '+p.u;};

  /* ---- 150 Ziehungen je Thema und Stufe ---- */
  for(const p of DD7U){
   for(const f of ['folge','lueck','wahl','aussage']){
    const tp=FRG.find(t=>t.id==='dd7-u'+p.u+'-'+f);if(!tp)continue;
    const soll={folge:'order',lueck:'input',wahl:'single',aussage:'multi'}[f];
    for(const lv of [1,2,3]){
     const laengen=new Set();
     for(let k=0;k<50;k++){
      let it=null;
      try{it=tp.g(lv,{});}catch(e){o.formen.push(tp.id+' lv'+lv+': '+e.message);break;}
      if(!it){o.formen.push(tp.id+' lv'+lv+': kein Item');break;}
      o.typen[it.type]=(o.typen[it.type]||0)+1;
      if(it.type!==soll)o.formen.push(tp.id+': Typ '+it.type+' statt '+soll);
      if(!it.prompt||!it.prompt.trim())o.formen.push(tp.id+': leere Frage');
      if(!it.explanation)o.formen.push(tp.id+': ohne Erklärung');

      if(it.type==='order'){
       laengen.add(it.order.length);
       if(!p.folge3.concat(p.folge4).some(x=>x.join('|')===it.order.join('|')))
        o.folge.push(tp.id+': Reihenfolge nicht aus den Geschichten');}

      if(it.type==='input'){
       const m=pruefLueck(p,it);
       if(m)o.formen.push(m);
       if(!Array.isArray(it.accept)||!it.accept.length)o.formen.push(tp.id+': ohne accept');
       if(it.fr!==true)o.formen.push(tp.id+': nicht als französisch gekennzeichnet');
       if(/\bje ______/.test(it.prompt)&&/^[aeiouéèêh]/i.test(it.answer))
        o.elision.push(tp.id+': «je ______» vor '+it.answer);}

      if(it.type==='single'){
       if(!Array.isArray(it.correct)||it.correct.length!==1||it.correct[0]!==0)
        o.wahl.push(tp.id+': richtige Antwort nicht an Stelle 0');
       if(it.options.length!==4)o.wahl.push(tp.id+': '+it.options.length+' Antworten');
       if(new Set(it.options).size!==it.options.length)o.wahl.push(tp.id+': doppelte Antwort');
       if(!p.wahl.some(w=>w[1]===it.options[0]))o.wahl.push(tp.id+': Antwort nicht aus den Sätzen');}

      if(it.type==='multi'){
       if(it.options.length!==4)o.aussagen.push(tp.id+': nicht vier Antworten');
       if(it.correct.length!==2)o.aussagen.push(tp.id+': nicht zwei richtige');
       if(new Set(it.options).size!==4)o.aussagen.push(tp.id+': doppelte Antwort');
       const t=p.texte.find(t=>it.prompt.includes(t[0]));
       if(!t)o.aussagen.push(tp.id+': Text nicht aus dem Paket');
       else{for(let i=0;i<4;i++){
        const a=t[1].find(a=>a.slice(0,3).includes(it.options[i]));
        if(!a){o.aussagen.push(tp.id+': Aussage nicht im Paket: '+it.options[i]);continue;}
        if((a[3]===1)!==it.correct.includes(i))
         o.aussagen.push(tp.id+': Markierung verdreht: '+it.options[i]);}}}
     }
     if(f==='folge')o.stufen['u'+p.u+'lv'+lv]=[...laengen].sort().join(',');
    }}}

  /* ---- Sprache: auf Stufe 3 steht die Aussage franzoesisch ---- */
  S.lang='de';
  for(const p of DD7U){
   const tp=FRG.find(t=>t.id==='dd7-u'+p.u+'-aussage');
   for(let k=0;k<12;k++){
    const it3=tp.g(3,{}), t3=p.texte.find(t=>it3.prompt.includes(t[0]));
    if(t3&&!it3.options.every(x=>t3[1].some(a=>a[2]===x)))o.sprache.push('U'+p.u+' Stufe 3 nicht französisch');
    const it1=tp.g(1,{}), t1=p.texte.find(t=>it1.prompt.includes(t[0]));
    if(t1&&!it1.options.every(x=>t1[1].some(a=>a[0]===x)))o.sprache.push('U'+p.u+' Stufe 1 nicht deutsch');}}
  for(const [lang,wort] of [['de','Lies den Text'],['en','Read the text'],['fr','Lis le texte']]){
   S.lang=lang;
   const tp=FRG.find(t=>t.id==='dd7-u1-aussage');
   if(!tp.g(1,{}).prompt.includes(wort))o.sprache.push('Frage nicht in '+lang);}
  S.lang='de';
  return o;});

 pruef('24 Themen, vier je Unité',r.fehlt.length===0&&r.themen===24,r.themen+(r.fehlt.length?' | '+r.fehlt.slice(0,4).join(' | '):''));
 pruef('Elision bei «je»',r.elision.length===0,r.elision.slice(0,4).join(' | '));
 pruef('Angleichung, Frageform und Imperativ rechnen richtig',r.daten.length===0,r.daten.slice(0,4).join(' | '));
 pruef('Geschichten vollständig und ohne Dublette',r.folge.length===0,r.folge.slice(0,4).join(' | '));
 pruef('Auswahlsätze sind eindeutig',r.wahl.length===0,r.wahl.slice(0,4).join(' | '));
 pruef('je Text genau zwei richtige Aussagen',r.aussagen.length===0,r.aussagen.slice(0,4).join(' | '));
 pruef('Typografie und Grenze zum Verlagswortschatz',r.schrift.length===0,r.schrift.slice(0,3).join(' | '));
 pruef('jede Form aus dem Satz nachgerechnet',r.formen.length===0,r.formen.slice(0,6).join(' | '));
 pruef('Sprache folgt Stufe und Oberfläche',r.sprache.length===0,r.sprache.slice(0,3).join(' | '));
 pruef('alle vier Fragetypen über 3600 Ziehungen',
  ['order','input','single','multi'].every(t=>(r.typen[t]||0)>=900),JSON.stringify(r.typen));
 const vier=Object.entries(r.stufen).filter(([k])=>/lv3$/.test(k)).every(([,v])=>/4/.test(v));
 const eins=Object.entries(r.stufen).filter(([k])=>/lv1$/.test(k)).every(([,v])=>!/4/.test(v));
 pruef('Stufe 3 bringt vierteilige Geschichten, Stufe 1 nicht',vier&&eins,JSON.stringify(r.stufen));
 pruef('keine Seitenfehler',seitenfehler.length===0,seitenfehler.slice(0,3).join(' | '));

 const roh=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 pruef('kein Verlagssatz aus der Erfassung in der App',
  !/sonnerie 1|Lösungshinweis|QUELLEaSKRIPT|004lmvzch-disdonc/.test(roh));

 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  — '+x:''));
 const schlecht=aus.filter(a=>a[0]==='FAIL').length;
 console.log(schlecht?('FEHLER: '+schlecht+' von '+aus.length):('alle '+aus.length+' Pruefungen bestanden'));
 await b.close();srv.close();process.exit(schlecht?1:0);})();
