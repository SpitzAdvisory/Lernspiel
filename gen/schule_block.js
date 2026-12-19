
/* ================= Stundenplan, Noten, Prüfungen =================
   Der Stundenplan kommt als Foto und wird zur Tabelle. Aus den Fächern
   dieser Tabelle speist sich danach die Fächerliste der Noten und der
   Prüfungen: ein Kind traegt ein, was es wirklich hat, und nicht, was
   eine feste Liste vorgibt.

   Die Erkennung wird nie blind uebernommen. Das Ergebnis erscheint als
   bearbeitbares Raster, und erst ein ausdrueckliches Sichern legt es ab.

   Zum Niveau: die Oberstufe im Kanton St. Gallen fuehrt Niveaufaecher in
   drei Anforderungsstufen, G fuer die Grundanforderungen, M fuer die
   mittleren, E fuer die erhoehten. Das Zeugnis weist das Niveau neben
   dem Fach aus; eine Umrechnung einer Note aus einem Niveau in ein
   anderes kennt der Lehrplan nicht. Die App rechnet darum auch keine:
   der Schnitt wird je Fach und Niveau gebildet und traegt das Kuerzel
   sichtbar mit. Eine 5 im Niveau G und eine 5 im Niveau E stehen
   nebeneinander, nicht uebereinander. */

const NIVEAUS=['','G','M','E'];
const WOCHENTAGE=[0,1,2,3,4,5,6,7];
function tagName(n){
 const de=['','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
 const en=['','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 const fr=['','lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
 return X(de[n]||'',en[n]||'',fr[n]||'');}
function tagKurz(n){return tagName(n).slice(0,2);}

/* ---------- Der Plan am Profil ---------- */
function planLesen(p){
 const s=p&&p.stundenplan;
 if(!s||!Array.isArray(s.tage))return null;
 return s;}
function planLektionen(p){
 const s=planLesen(p);if(!s)return [];
 const out=[];
 for(const t of s.tage)for(const l of (t.lektionen||[]))
  out.push(Object.assign({tag:+t.tag||0},l));
 return out.sort((a,b)=>(a.tag-b.tag)||String(a.von||'').localeCompare(String(b.von||'')));}
/* Die Faecher des eigenen Plans, je Fach das Niveau, das dort steht. */
function planFaecher(p){
 const m=new Map();
 for(const l of planLektionen(p)){
  const f=String(l.fach||'').trim();if(!f)continue;
  const nv=String(l.niveau||'').toUpperCase().replace(/[^GME]/g,'');
  if(!m.has(f)||(!m.get(f)&&nv))m.set(f,nv);}
 return [...m.entries()].map(([fach,niveau])=>({fach,niveau}))
  .sort((a,b)=>a.fach.localeCompare(b.fach,'de'));}
/* Die Liste fuer Noten und Pruefungen: der eigene Plan zuerst, die
   kantonale Liste nur, solange kein Plan erfasst ist. */
function schulFaecher(p){
 const eigen=planFaecher(p);
 return eigen.length?eigen:NOTE_FAECHER.map(f=>({fach:f,niveau:''}));}
function niveauVon(p,fach){
 const e=planFaecher(p).find(x=>x.fach===fach);
 return e?e.niveau:'';}
function fachMitNiveau(fach,niveau){
 return niveau?fach+' ('+niveau+')':fach;}
async function planSichern(p,plan){
 const prof=S.profiles.find(x=>x.id===p.id);if(!prof)return;
 if(plan)prof.stundenplan=plan;else delete prof.stundenplan;
 await saveProfiles();}

/* ---------- Was aus dem Foto kommt ---------- */
/* Die Antwort des Vermittlers ist Text. Sie wird geprueft, bevor sie
   ein Plan wird: alles, was nicht in die Form passt, faellt heraus
   statt geraten zu werden. */
function planAusText(txt){
 let roh=String(txt||'').trim();
 const zaun=/^```(?:json)?\s*([\s\S]*?)\s*```$/m.exec(roh);
 if(zaun)roh=zaun[1];
 const a=roh.indexOf('{'),b=roh.lastIndexOf('}');
 if(a<0||b<a)return null;
 let d=null;
 try{d=JSON.parse(roh.slice(a,b+1));}catch(e){return null;}
 if(!d||!Array.isArray(d.tage))return null;
 const zeit=s=>{const m=/^(\d{1,2})[:.](\d{2})$/.exec(String(s||'').trim());
  if(!m)return '';const h=+m[1],i=+m[2];
  return (h>=0&&h<=23&&i>=0&&i<=59)?pad(h)+':'+pad(i):'';};
 const tage=[];
 for(const t of d.tage){
  const n=+t.tag;if(!(n>=1&&n<=7))continue;
  const lek=[];
  for(const l of (t.lektionen||[])){
   const fach=String(l.fach||'').trim().slice(0,40);
   if(!fach)continue;
   lek.push({von:zeit(l.von),bis:zeit(l.bis),fach,
    niveau:String(l.niveau||'').toUpperCase().replace(/[^GME]/g,'').slice(0,1),
    zimmer:String(l.zimmer||'').trim().slice(0,20),
    lehrperson:String(l.lehrperson||'').trim().slice(0,40)});}
  if(lek.length)tage.push({tag:n,lektionen:lek.sort((x,y)=>String(x.von).localeCompare(String(y.von)))});}
 if(!tage.length)return null;
 return {erfasst:new Date().toISOString(),tage:tage.sort((x,y)=>x.tag-y.tag)};}

/* Ein Foto ist gross und selten quadratisch. Fuer die Erkennung wird es
   auf eine brauchbare Kante gebracht und als PNG uebergeben: der
   Vermittler erwartet PNG, und ein Telefon liefert JPEG. */
function bildAlsPng(datei,kante){
 return new Promise((fertig,schief)=>{
  const leser=new FileReader();
  leser.onerror=()=>schief(new Error('lesefehler'));
  leser.onload=()=>{
   const bild=new Image();
   bild.onerror=()=>schief(new Error('kein-bild'));
   bild.onload=()=>{
    const k=kante||1600;
    const f=Math.min(1,k/Math.max(bild.width,bild.height));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(bild.width*f));
    c.height=Math.max(1,Math.round(bild.height*f));
    const g=c.getContext('2d');
    g.fillStyle='#FFFFFF';g.fillRect(0,0,c.width,c.height);
    g.drawImage(bild,0,0,c.width,c.height);
    fertig(c.toDataURL('image/png'));};
   bild.src=leser.result;};
  leser.readAsDataURL(datei);});}

/* ---------- Prüfungen ---------- */
function pruefListe(p){return ((p&&p.pruefungen)||[]).slice()
 .sort((a,b)=>String(a.d||'').localeCompare(String(b.d||'')));}
function pruefOffen(p,jetzt){
 const heute=new Date(jetzt||Date.now()).toISOString().slice(0,10);
 return pruefListe(p).filter(x=>String(x.d||'')>=heute);}
function pruefTageBis(x,jetzt){
 const a=new Date((jetzt?new Date(jetzt):new Date()).toISOString().slice(0,10));
 const b=new Date(String(x.d||'').slice(0,10));
 if(isNaN(b))return null;
 return Math.round((b-a)/86400000);}
async function pruefSichern(p,liste){
 const prof=S.profiles.find(x=>x.id===p.id);if(!prof)return;
 prof.pruefungen=liste;await saveProfiles();}
/* Der Schalter in der Verwaltung. Ohne ihn erscheinen Noten und
   Pruefungen beim Kind gar nicht. */
function schuleAn(p){return !!(p&&p.schule);}

/* ---------- Der Stundenplan als Schirm ---------- */
function viewStundenplan(p,o){
 o=o||{};
 const zurueck=o.back||(()=>viewHome());
 const wieder=()=>viewStundenplan(p,o);
 /* Der Entwurf lebt nur in diesem Schirm. Gespeichert wird erst auf
    ausdruecklichen Befehl. */
 let entwurf=o.entwurf||(planLesen(p)?JSON.parse(JSON.stringify(planLesen(p))):null);
 const status=h('p',{class:'small muted',style:'min-height:1.3em;margin:6px 0 0','aria-live':'polite'});
 const datei=h('input',{type:'file',accept:'image/*',capture:'environment',style:'display:none'});
 const knopf=h('button',{class:'btn big',onclick:()=>datei.click()},'📷 '+t('planFoto'));
 datei.addEventListener('change',async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  datei.value='';
  knopf.disabled=true;status.textContent=t('planLiest');
  try{
   const png=await bildAlsPng(f,1600);
   const txt=await leseHandschrift(png,'stundenplan');
   const plan=planAusText(txt);
   if(!plan){status.textContent=t('planNichts');knopf.disabled=false;return;}
   o.entwurf=plan;
   viewStundenplan(p,o);
  }catch(err){
   status.textContent=t('planFehler',{e:String((err&&err.message)||err).slice(0,80)});
   knopf.disabled=false;}});

 const teile=[h('section',{class:'card'},
  h('h3',{style:'margin-top:0'},t('planNeu')),
  h('p',{class:'small muted'},t('planHinweis')),
  knopf,datei,status)];

 if(entwurf){
  const neu=!!o.entwurf;
  const zeilen=[];
  for(const tg of entwurf.tage)for(const l of tg.lektionen)zeilen.push({tg,l});
  const feld=(wert,setz,platz,breit)=>{
   const i=h('input',{type:'text',value:wert||'',placeholder:platz||'',
    style:'width:'+(breit||'100%')});
   i.addEventListener('input',()=>setz(i.value));return i;};
  const nivWahl=(l)=>{
   const s=h('select',{},NIVEAUS.map(n=>h('option',{value:n},n||'–')));
   s.value=l.niveau||'';
   s.addEventListener('change',()=>{l.niveau=s.value;});return s;};
  const liste=h('div',{class:'list'},zeilen.map(({tg,l})=>h('div',{class:'item',style:'align-items:flex-start'},
   h('div',{class:'grow stack',style:'gap:6px'},
    h('div',{class:'row',style:'gap:8px;align-items:center;flex-wrap:wrap'},
     h('b',{style:'min-width:5.5em'},tagName(tg.tag)),
     feld(l.von,v=>l.von=v,'08:00','5.5em'),
     h('span',{},'–'),
     feld(l.bis,v=>l.bis=v,'08:45','5.5em')),
    h('div',{class:'row',style:'gap:8px;align-items:center;flex-wrap:wrap'},
     feld(l.fach,v=>l.fach=v,t('notenFach'),'11em'),
     nivWahl(l),
     feld(l.zimmer,v=>l.zimmer=v,t('planZimmer'),'7em'),
     feld(l.lehrperson,v=>l.lehrperson=v,t('planLehrperson'),'11em'))),
   h('button',{class:'btn ghost small',onclick:async()=>{
     tg.lektionen=tg.lektionen.filter(x=>x!==l);
     entwurf.tage=entwurf.tage.filter(x=>x.lektionen.length);
     o.entwurf=entwurf;viewStundenplan(p,o);}},t('delete')))));
  teile.push(h('section',{class:'card'},
   h('div',{class:'row',style:'justify-content:space-between;align-items:baseline'},
    h('h3',{style:'margin:0'},neu?t('planPruefen'):t('planTitel')),
    h('span',{class:'small muted'},t('planLektionen',{n:zeilen.length}))),
   neu?h('p',{class:'small'},t('planPruefenText')):null,
   liste,
   h('div',{class:'row',style:'gap:10px;margin-top:10px'},
    h('button',{class:'btn',onclick:async()=>{
      const sauber={erfasst:new Date().toISOString(),
       tage:entwurf.tage.map(tg=>({tag:tg.tag,
        lektionen:tg.lektionen.filter(l=>String(l.fach||'').trim())}))
        .filter(tg=>tg.lektionen.length)};
      if(!sauber.tage.length)return void(status.textContent=t('planLeer'));
      await planSichern(p,sauber);
      delete o.entwurf;
      toast(t('planGesichert'));viewStundenplan(p,o);}},t('planSichern')),
    neu?h('button',{class:'btn ghost',onclick:()=>{delete o.entwurf;viewStundenplan(p,o);}},t('cancel'))
     :h('button',{class:'btn danger',onclick:async()=>{
       if(!confirm(t('planWegFrage')))return;
       await planSichern(p,null);delete o.entwurf;viewStundenplan(p,o);}},t('planWeg')))));
  const faecher=planFaecher({stundenplan:entwurf});
  if(faecher.length)teile.push(h('section',{class:'card'},
   h('h3',{style:'margin-top:0'},t('planFaecher')),
   h('p',{class:'small muted'},t('planFaecherText')),
   h('p',{},faecher.map(f=>fachMitNiveau(f.fach,f.niveau)).join(' · '))));
 }
 zeigeSeite(topbar(t('planTitel'),{back:zurueck,rerender:wieder}),
  h('main',{class:'page stack'},teile));
}

/* ---------- Prüfungen als Schirm ---------- */
function viewPruefungen(p,o){
 o=o||{};
 const zurueck=o.back||(()=>viewHome());
 const wieder=()=>viewPruefungen(p,o);
 const liste=pruefListe(p);
 const heute=new Date().toISOString().slice(0,10);
 const faecher=schulFaecher(p);
 const dIn=h('input',{type:'date',value:heute,min:'2020-01-01'});
 const fSel=h('select',{},faecher.map(f=>h('option',{value:f.fach},fachMitNiveau(f.fach,f.niveau))));
 const sIn=h('input',{type:'text',placeholder:t('pruefStoffPlatz'),maxlength:'80'});
 const status=h('p',{class:'small muted',style:'min-height:1.3em;margin:6px 0 0','aria-live':'polite'});
 const dazu=async()=>{
  const fach=String(fSel.value||'').trim();
  if(!fach)return void(status.textContent=t('notenOhneFach'));
  if(!dIn.value)return void(status.textContent=t('pruefOhneDatum'));
  await pruefSichern(p,liste.concat([{id:'p'+Date.now(),d:dIn.value,fach,
   niveau:niveauVon(p,fach),stoff:String(sIn.value||'').trim().slice(0,80)}]));
  wieder();};
 const weg=async(x)=>{
  if(!confirm(t('pruefWegFrage',{a:x.fach,b:x.d})))return;
  await pruefSichern(p,liste.filter(y=>y!==x&&y.id!==x.id));wieder();};
 const teile=[h('section',{class:'card'},
  h('h3',{style:'margin-top:0'},t('pruefNeu')),
  h('div',{class:'stack'},
   h('div',{},h('label',{class:'f'},t('notenDatum')),dIn),
   h('div',{},h('label',{class:'f'},t('notenFach')),fSel),
   h('div',{},h('label',{class:'f'},t('pruefStoff')),sIn),
   h('button',{class:'btn',onclick:dazu},t('pruefDazu'))),
  status)];
 const offen=pruefOffen(p);
 const vorbei=liste.filter(x=>!offen.includes(x));
 const zeile=(x)=>{
  const tage=pruefTageBis(x);
  const nah=tage!=null&&tage<=3;
  return h('div',{class:'item'},
   h('div',{class:'grow'},
    h('b',{style:nah?'color:var(--red)':''},fachMitNiveau(x.fach,x.niveau)),
    h('div',{class:'small muted'},x.d
     +(tage!=null&&tage>=0?' · '+(tage===0?t('pruefHeute'):t('pruefInTagen',{n:tage})):'')
     +(x.stoff?' · '+x.stoff:''))),
   h('button',{class:'btn ghost small',onclick:()=>weg(x)},t('delete')));};
 if(offen.length)teile.push(h('section',{class:'card'},
  h('h3',{style:'margin-top:0'},t('pruefOffen')),
  h('div',{class:'list'},offen.map(zeile))));
 if(vorbei.length)teile.push(h('section',{class:'card'},
  h('h3',{style:'margin-top:0'},t('pruefVorbei')),
  h('div',{class:'list'},vorbei.reverse().map(zeile))));
 if(!liste.length)teile.push(h('section',{class:'card'},
  h('p',{class:'muted',style:'margin:0'},t('pruefKeine'))));
 zeigeSeite(topbar(t('pruefTitel'),{back:zurueck,rerender:wieder}),
  h('main',{class:'page stack'},teile));
}
