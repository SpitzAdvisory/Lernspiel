/* Eine Lektion in einer Zeile. Auf dem Telefon ist nebeneinander kein
   Platz; untereinander wuerde ein ganzer Stundenplan zu einer endlosen
   Seite. Die Zeile zeigt darum, was zaehlt, und oeffnet zum Aendern
   einen Dialog. */
function planZeile(tg,l,aendern,weg){
 const kopf=[l.von||'',l.bis?'–'+l.bis:''].join('').trim();
 const unten=[l.zimmer,l.lehrperson].filter(Boolean).join(' · ');
 return h('div',{class:'item'},
  h('div',{class:'grow'},
   h('b',{},(kopf?kopf+'  ':'')+fachMitNiveau(l.fach||'',l.niveau||'')),
   unten?h('div',{class:'small muted'},unten):null),
  h('button',{class:'btn ghost small',onclick:()=>aendern(tg,l)},t('planAendern')),
  weg?h('button',{class:'btn ghost small',onclick:()=>weg(tg,l)},t('delete')):null);}

/* Der Dialog zum Aendern einer Lektion. */
function planDialog(tg,l,fertig){
 const dlg=$('#dlg');
 const f=(wert,platz)=>h('input',{type:'text',value:wert||'',placeholder:platz||'',maxlength:'40'});
 const vIn=f(l.von,'08:00'),bIn=f(l.bis,'08:45'),faIn=f(l.fach,t('notenFach'));
 const zIn=f(l.zimmer,t('planZimmer')),leIn=f(l.lehrperson,t('planLehrperson'));
 const tSel=h('select',{},[1,2,3,4,5,6,7].map(n=>h('option',{value:String(n)},tagName(n))));
 tSel.value=String(tg.tag);
 const nSel=h('select',{},NIVEAUS.map(n=>h('option',{value:n},n||'–')));
 nSel.value=l.niveau||'';
 const zeit=s=>{const m=/^(\d{1,2})[:.]?(\d{2})$/.exec(String(s||'').trim());
  if(!m)return '';const a=+m[1],i=+m[2];
  return (a>=0&&a<=23&&i>=0&&i<=59)?pad(a)+':'+pad(i):'';};
 dlg.replaceChildren(h('div',{class:'stack'},
  h('h2',{},t('planLektion')),
  h('div',{},h('label',{class:'f'},t('planTag')),tSel),
  h('div',{class:'row',style:'gap:10px'},
   h('div',{class:'grow'},h('label',{class:'f'},t('planVon')),vIn),
   h('div',{class:'grow'},h('label',{class:'f'},t('planBis')),bIn)),
  h('div',{class:'row',style:'gap:10px'},
   h('div',{class:'grow'},h('label',{class:'f'},t('notenFach')),faIn),
   h('div',{},h('label',{class:'f'},t('planNiveau')),nSel)),
  h('div',{},h('label',{class:'f'},t('planZimmer')),zIn),
  h('div',{},h('label',{class:'f'},t('planLehrperson')),leIn),
  h('div',{class:'row'},
   h('button',{class:'btn',onclick:()=>{
     const fach=String(faIn.value||'').trim();
     if(!fach)return faIn.focus();
     l.von=zeit(vIn.value);l.bis=zeit(bIn.value);l.fach=fach.slice(0,40);
     l.niveau=String(nSel.value||'');
     l.zimmer=String(zIn.value||'').trim().slice(0,20);
     l.lehrperson=String(leIn.value||'').trim().slice(0,40);
     dlg.close();fertig(+tSel.value);}},t('save')),
   h('button',{class:'btn ghost',onclick:()=>dlg.close()},t('cancel')))));
 dlg.showModal();faIn.focus();}

/* Eine Lektion von einem Tag auf einen anderen schieben. */
function planUmhaengen(plan,tg,l,neuerTag){
 if(!neuerTag||neuerTag===tg.tag)return plan;
 tg.lektionen=tg.lektionen.filter(x=>x!==l);
 let ziel=plan.tage.find(x=>x.tag===neuerTag);
 if(!ziel){ziel={tag:neuerTag,lektionen:[]};plan.tage.push(ziel);}
 ziel.lektionen.push(l);
 plan.tage=plan.tage.filter(x=>x.lektionen.length).sort((a,b)=>a.tag-b.tag);
 for(const x of plan.tage)x.lektionen.sort((a,b)=>String(a.von||'').localeCompare(String(b.von||'')));
 return plan;}

function viewStundenplan(p,o){
 o=o||{};
 const zurueck=o.back||(()=>viewHome());
 const wieder=()=>viewStundenplan(p,o);
 /* Der Entwurf lebt nur in diesem Schirm. Gespeichert wird erst auf
    ausdruecklichen Befehl; eine Erkennung wird nie blind uebernommen. */
 const gesichert=planLesen(p);
 const entwurf=o.entwurf||null;
 const zeigen=entwurf||(gesichert?JSON.parse(JSON.stringify(gesichert)):null);
 const status=h('p',{class:'small muted',style:'min-height:1.3em;margin:6px 0 0','aria-live':'polite'});
 const datei=h('input',{type:'file',accept:'image/*',capture:'environment',style:'display:none'});
 const knopf=h('button',{class:'btn big',onclick:()=>datei.click()},
  '📷 '+(gesichert?t('planNeuFoto'):t('planFoto')));
 datei.addEventListener('change',async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  datei.value='';
  knopf.disabled=true;status.textContent=t('planLiest');
  try{
   const png=await bildAlsPng(f,1600);
   const txt=await leseHandschrift(png,'stundenplan');
   const plan=planAusText(txt);
   if(!plan){status.textContent=t('planNichts');knopf.disabled=false;return;}
   o.entwurf=plan;viewStundenplan(p,o);
  }catch(err){
   status.textContent=t('planFehler',{e:String((err&&err.message)||err).slice(0,80)});
   knopf.disabled=false;}});

 const teile=[];
 /* Ohne Plan steht die Aufforderung oben; mit Plan steht sie unten, denn
    dann will das Kind zuerst sehen, was es hat. */
 const fotoKarte=h('section',{class:'card'},
  h('h3',{style:'margin-top:0'},gesichert?t('planErsetzen'):t('planNeu')),
  h('p',{class:'small muted'},gesichert?t('planErsetzenText'):t('planHinweis')),
  knopf,datei,status);
 if(!gesichert&&!entwurf)teile.push(fotoKarte);

 if(zeigen){
  const neu=!!entwurf;
  const merken=()=>{o.entwurf=zeigen;viewStundenplan(p,o);};
  const aendern=(tg,l)=>planDialog(tg,l,(neuerTag)=>{
   planUmhaengen(zeigen,tg,l,neuerTag);merken();});
  const weg=(tg,l)=>{
   tg.lektionen=tg.lektionen.filter(x=>x!==l);
   zeigen.tage=zeigen.tage.filter(x=>x.lektionen.length);
   merken();};
  const anzahl=zeigen.tage.reduce((n,t)=>n+t.lektionen.length,0);
  const tage=zeigen.tage.map(tg=>h('section',{class:'card'},
   h('h3',{style:'margin-top:0'},tagName(tg.tag)),
   h('div',{class:'list'},tg.lektionen.map(l=>planZeile(tg,l,aendern,weg)))));
  teile.push(h('section',{class:'card'},
   h('div',{class:'row',style:'justify-content:space-between;align-items:baseline'},
    h('h3',{style:'margin:0'},neu?t('planPruefen'):t('planWoche')),
    h('span',{class:'small muted'},t('planLektionen',{n:anzahl}))),
   neu?h('p',{class:'small'},t('planPruefenText')):null,
   h('div',{class:'row',style:'gap:10px;margin-top:8px;flex-wrap:wrap'},
    h('button',{class:'btn',onclick:async()=>{
      const sauber={erfasst:new Date().toISOString(),
       tage:zeigen.tage.map(tg=>({tag:tg.tag,
        lektionen:tg.lektionen.filter(l=>String(l.fach||'').trim())}))
        .filter(tg=>tg.lektionen.length)};
      if(!sauber.tage.length)return void(status.textContent=t('planLeer'));
      await planSichern(p,sauber);delete o.entwurf;
      toast(t('planGesichert'));viewStundenplan(p,o);}},t('planSichern')),
    h('button',{class:'btn ghost',onclick:()=>{
      const tg=zeigen.tage[0]||(zeigen.tage[0]={tag:1,lektionen:[]});
      const l={von:'',bis:'',fach:'',niveau:'',zimmer:'',lehrperson:''};
      tg.lektionen.push(l);
      planDialog(tg,l,(neuerTag)=>{
       if(!String(l.fach||'').trim())tg.lektionen=tg.lektionen.filter(x=>x!==l);
       else planUmhaengen(zeigen,tg,l,neuerTag);
       merken();});}},t('planLektionDazu')),
    neu?h('button',{class:'btn ghost',onclick:()=>{delete o.entwurf;viewStundenplan(p,o);}},t('cancel')):null)));
  teile.push(...tage);
  const faecher=planFaecher({stundenplan:zeigen});
  if(faecher.length)teile.push(h('section',{class:'card'},
   h('h3',{style:'margin-top:0'},t('planFaecher')),
   h('p',{class:'small muted'},t('planFaecherText')),
   h('p',{style:'margin:0'},faecher.map(f=>fachMitNiveau(f.fach,f.niveau)).join(' · '))));
 }

 /* Noten und Pruefungen haengen am Plan: hier stehen beide Wege, und
    hier wird dazu ermuntert. Im Hauptmenu erscheinen sie erst, wenn
    etwas darin steht. */
 if(gesichert||entwurf){
  const n=notenListe(p).length,pr=pruefListe(p).length;
  teile.push(h('section',{class:'card'},
   h('h3',{style:'margin-top:0'},t('planDazu')),
   h('p',{class:'small muted'},t('planDazuText')),
   h('div',{class:'list'},
    h('button',{class:'item',onclick:()=>viewNoten(p,{back:wieder})},
     h('span',{style:'font-size:1.4rem'},'📓'),
     h('div',{class:'grow'},h('b',{},t('notenTitel')),
      h('div',{class:'small muted'},n?t('notenZahl',{n}):t('notenKeine'))),
     h('span',{'aria-hidden':'true'},'›')),
    h('button',{class:'item',onclick:()=>viewPruefungen(p,{back:wieder})},
     h('span',{style:'font-size:1.4rem'},'📝'),
     h('div',{class:'grow'},h('b',{},t('pruefTitel')),
      h('div',{class:'small muted'},pr?t('pruefZahl',{n:pr}):t('pruefKeine'))),
     h('span',{'aria-hidden':'true'},'›')))));
 }
 if(gesichert&&!entwurf){
  teile.push(fotoKarte);
  teile.push(h('section',{class:'card'},
   h('button',{class:'btn danger',onclick:async()=>{
     if(!confirm(t('planWegFrage')))return;
     await planSichern(p,null);delete o.entwurf;viewStundenplan(p,o);}},t('planWeg'))));
 }
 zeigeSeite(topbar(t('planTitel'),{back:zurueck,rerender:wieder}),
  h('main',{class:'page stack'},teile));
}
