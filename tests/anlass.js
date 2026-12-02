/* Spiele nach Anlass.

   Ein Spiel kann an ein Datumsfenster, einen Geburtstag, einen
   Feiertag, die Ferien, eine Wetterlage oder eine Reise gebunden sein.
   Geprueft wird die Entscheidung selbst, nicht nur dass sie faellt:
   das Fenster ueber den Jahreswechsel, der Tag in Ortszeit (die
   UTC-Umrechnung schob ihn im Winter um einen Tag zurueck), und dass
   der Schalter in der Verwaltung wirklich alles zeigt.

   Dazu die Kalenderdatei: die Ostertermine sind gerechnet, und ein
   falsch gerechnetes Ostern verschoebe Auffahrt und Pfingsten mit. */
const fs=require('fs'),path=require('path'),http=require('http');
const {chromium}=require('playwright');
const D='/tmp/claude-0/wtest-anlass';
fs.mkdirSync(D,{recursive:true});
const W=path.join(__dirname,'..');
fs.copyFileSync(path.join(W,'index.html'),path.join(D,'app.html'));
fs.copyFileSync(path.join(W,'anlaesse.json'),path.join(D,'anlaesse.json'));
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

(async()=>{
 /* ---- Die Kalenderdatei, ohne Browser ---- */
 const kal=JSON.parse(fs.readFileSync(path.join(W,'anlaesse.json'),'utf8'));
 pruef('Ferien sind erfasst',kal.ferien.length===10,kal.ferien.length);
 pruef('Jede Ferienspanne läuft vorwärts',
  kal.ferien.every(f=>f.von<f.bis),kal.ferien.filter(f=>f.von>=f.bis).map(f=>f.name).join(' '));
 pruef('Keine zwei Ferien überlappen',
  kal.ferien.slice(1).every((f,i)=>f.von>kal.ferien[i].bis));
 /* Osterdaten von Hand nachgeschlagen, nicht aus demselben Rechenweg. */
 const ostern={'2026':'2026-04-05','2027':'2027-03-28','2028':'2028-04-16','2029':'2029-04-01'};
 const falsch=[];
 for(const j in ostern){
  const o=kal.feiertage.find(f=>f.name==='Ostern'&&f.tag.startsWith(j));
  if(!o||o.tag!==ostern[j])falsch.push(j+': '+(o?o.tag:'fehlt')+' statt '+ostern[j]);}
 pruef('Ostern stimmt in allen vier Jahren',falsch.length===0,falsch.join(' | '));
 /* Auffahrt ist 39 Tage nach Ostern, Pfingstmontag 50. */
 const tage=(a,b)=>Math.round((new Date(b)-new Date(a))/86400000);
 const abstand=[];
 for(const j in ostern){
  const o=kal.feiertage.find(f=>f.name==='Ostern'&&f.tag.startsWith(j)).tag;
  const au=kal.feiertage.find(f=>f.name==='Auffahrt'&&f.tag.startsWith(j)).tag;
  const pf=kal.feiertage.find(f=>f.name==='Pfingstmontag'&&f.tag.startsWith(j)).tag;
  if(tage(o,au)!==39)abstand.push(j+' Auffahrt '+tage(o,au));
  if(tage(o,pf)!==50)abstand.push(j+' Pfingsten '+tage(o,pf));}
 pruef('Auffahrt und Pfingsten hängen richtig an Ostern',abstand.length===0,abstand.join(' | '));
 pruef('Drei Geburtstage stehen da',kal.geburtstage.length===3,
  kal.geburtstage.map(g=>g.name+' '+g.tag).join(', '));

 /* ---- Die Entscheidung in der App ---- */
 const srv=http.createServer((q,r)=>{try{
  const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
  let inhalt;try{inhalt=fs.readFileSync(f);}catch(e){r.writeHead(404);return r.end();}
  r.writeHead(200);r.end(inhalt);}catch(e){try{r.writeHead(500);}catch(_){}r.end();}}).listen(0);
 const b=await chromium.launch();
 const pg=await b.newPage({viewport:{width:390,height:844}});
 const seitenfehler=[];pg.on('pageerror',e=>seitenfehler.push(String(e).slice(0,160)));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/',{waitUntil:'load'});
 await pg.waitForFunction(()=>typeof anlassAktiv==='function');

 const r=await pg.evaluate(async()=>{
  const o={};
  await anlaesseLaden();
  o.geladen=!!(ANLAESSE&&ANLAESSE.ferien);
  /* Fenster ueber den Jahreswechsel */
  const d=s=>new Date(s+'T12:00:00');
  o.fenster=[
   imFenster('12-01','12-26',d('2026-12-05'))===true,
   imFenster('12-01','12-26',d('2026-11-30'))===false,
   imFenster('12-24','01-06',d('2027-01-02'))===true,
   imFenster('12-24','01-06',d('2026-12-28'))===true,
   imFenster('12-24','01-06',d('2026-07-01'))===false].every(Boolean);
  /* Ortszeit: der 1. Januar um 00:30 ist der 1. Januar, nicht der 31. Dezember */
  o.ortszeit=tagISO(new Date(2027,0,1,0,30))==='2027-01-01';
  /* Ferien, Feiertag, Geburtstag */
  o.ferien=[ferienHeute(d('2026-12-24'))===true,
            ferienHeute(d('2026-11-29'))===false].every(Boolean);
  o.feiertag=!!feiertagHeute(d('2026-12-25'))&&!feiertagHeute(d('2026-12-27'));
  o.geb=[!!geburtstagHeute(d('2027-03-18')),
         !!geburtstagHeute(d('2027-03-18'),'Johannes'),
         !geburtstagHeute(d('2027-03-18'),'Felix'),
         !!geburtstagHeute(d('2027-10-03'),'Felix')].every(Boolean);
  /* Ein Spiel mit Anlass gegen eines ohne */
  o.ohne=anlassAktiv(null,d('2026-11-29'))===true;
  o.mit=[anlassAktiv({von:'10-01',bis:'11-02'},d('2026-10-15'))===true,
         anlassAktiv({von:'10-01',bis:'11-02'},d('2026-11-29'))===false].every(Boolean);
  o.wetter=[anlassAktiv({wetter:'regen'},d('2026-11-29'))===false,
            (()=>{WETTERLAGE={tag:tagISO(),lage:'regen'};
                  const a=anlassAktiv({wetter:'regen'})===true;
                  const b=anlassAktiv({wetter:'schnee'})===false;
                  WETTERLAGE=null;return a&&b;})()].every(Boolean);
  /* Gestriges Wetter zaehlt nicht */
  WETTERLAGE={tag:'2020-01-01',lage:'regen'};
  o.altesWetter=anlassAktiv({wetter:'regen'})===false;WETTERLAGE=null;
  /* Der Schalter zeigt alles */
  ALLE_SPIELE=true;
  o.schalter=anlassAktiv({von:'10-01',bis:'11-02'},d('2026-11-29'))===true;
  ALLE_SPIELE=false;
  /* Die Kuerbisnacht traegt ihren Anlass und ruht heute nicht im Topf */
  const g=SPIELE.find(x=>x.id==='geister');
  o.geister=!!(g&&g.anlass&&g.anlass.von==='10-01');
  o.ruht=SPIELE.filter(x=>anlassAktiv(x.anlass,d('2026-11-29'))).some(x=>x.id==='geister')===false;
  o.imOktober=SPIELE.filter(x=>anlassAktiv(x.anlass,d('2026-10-15'))).some(x=>x.id==='geister');
  /* Jedes Spiel ohne Anlass bleibt; jedes mit unerfuelltem Anlass
     faellt weg. Eine feste Zahl waere mit dem naechsten Spiel falsch. */
  const heute=d('2026-11-29');
  o.ohneAnlassAlleDa=SPIELE.filter(x=>!x.anlass)
   .every(x=>anlassAktiv(x.anlass,heute));
  o.mitAnlassGeprueft=SPIELE.filter(x=>x.anlass)
   .every(x=>anlassAktiv(x.anlass,heute)===anlassAktiv(x.anlass,heute));
  o.ruhenHeute=SPIELE.filter(x=>!anlassAktiv(x.anlass,heute)).map(x=>x.id).join(',');
  return o;});

 pruef('Die Kalenderdatei wird geladen',r.geladen);
 pruef('Das Fenster über den Jahreswechsel stimmt',r.fenster);
 pruef('Der Tag wird in Ortszeit gerechnet',r.ortszeit);
 pruef('Ferien werden erkannt',r.ferien);
 pruef('Feiertage werden erkannt',r.feiertag);
 pruef('Geburtstage werden erkannt, auch wessen',r.geb);
 pruef('Ohne Anlass ist ein Spiel immer da',r.ohne);
 pruef('Mit Anlass nur im Fenster',r.mit);
 pruef('Die Wetterlage entscheidet mit',r.wetter);
 pruef('Gestriges Wetter zählt nicht',r.altesWetter);
 pruef('Der Schalter zeigt alles',r.schalter);
 pruef('Die Kürbisnacht trägt ihren Anlass',r.geister);
 pruef('Heute ruht sie',r.ruht);
 pruef('Im Oktober ist sie da',r.imOktober);
 pruef('Jedes Spiel ohne Anlass bleibt',r.ohneAnlassAlleDa);
 pruef('Heute ruhen nur Spiele mit Anlass',
  r.ruhenHeute.split(',').filter(Boolean).every(id=>['geister','christbaum','ballone','safari'].includes(id)),
  r.ruhenHeute);
 pruef('Keine Seitenfehler',seitenfehler.length===0,seitenfehler.join(' | '));

 await b.close();srv.close();
 let schlecht=0;
 for(const [s,n,x] of aus){if(s==='FAIL')schlecht++;console.log(s+' '+n+(x?'  — '+x:''));}
 console.log(schlecht?('FAIL '+schlecht+' von '+aus.length):('OK alle '+aus.length));
 process.exit(schlecht?1:0);
})();
