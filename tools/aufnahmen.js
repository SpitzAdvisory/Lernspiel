/* Fehlende Aussprache-Aufnahmen nachziehen.
 *
 *   node tools/aufnahmen.js fr            - zeigt, was fehlt
 *   node tools/aufnahmen.js fr --machen   - erzeugt die fehlenden Dateien
 *
 * Der Weg geht ueber den Vermittler, nicht direkt zu ElevenLabs: dort
 * liegt der Schluessel, und von dort kommen auch die bestehenden
 * Aufnahmen - gleiche Stimme, gleiches Modell, gleiches Format.
 *
 * Der Dateiname ist der Hash des Wortes, genau wie in der App. Die
 * Rechnung ist die der App und nicht die lehrbuchreine FNV-1a: JavaScript
 * verliert bei der Multiplikation Stellen. Wer sie in Python sauber
 * nachbaut, bekommt andere Namen und findet keine Datei.
 */
const fs=require('fs'),path=require('path');

const WURZEL=path.join(__dirname,'..');
const VERMITTLER='https://spitz-lernen.urs-409.workers.dev';
const HERKUNFT='https://spitzadvisory.github.io';

function fnv1a(str){let hh=0x811c9dc5;const b=new TextEncoder().encode(String(str).normalize('NFC').trim());
 for(let i=0;i<b.length;i++){hh^=b[i];hh=(hh*0x01000193)>>>0;}return ('0000000'+hh.toString(16)).slice(-8);}

/* Dieselbe Vorbereitung wie in der App: ausgeschriebene Kuerzel, keine
   Auslassungspunkte. Gesprochen wird «say», benannt wird nach dem Wort. */
const DEKURZ=[[/\bjmdn\./g,'jemanden'],[/\bjmdm\./g,'jemandem'],[/\bjmds\./g,'jemandes'],
 [/\bjmd\./g,'jemand'],[/\betw\./g,'etwas'],[/\busw\./g,'und so weiter'],
 [/\bbzw\./g,'beziehungsweise'],[/\bca\./g,'circa']];
function lesbar(text,spr){
 let s=String(text).replace(/…/g,'');
 if((spr||'fr')==='fr')s=s.replace(/\bqc\b/g,'quelque chose').replace(/\bqn\b/g,'quelqu’un');
 else{s=s.replace(/;/g,', ');
  if((spr||'fr')==='de')for(const [r,x] of DEKURZ)s=s.replace(r,x);}
 return s.replace(/\s+/g,' ').trim();}

/* Der Wortschatz liegt im Klartext nur lokal. Je Sprache die Spalte. */
const SPALTE={fr:0,de:1,en:2};
function woerter(spr){
 const p=path.join(WURZEL,'vocabulaire.json');
 if(!fs.existsSync(p)){console.error('vocabulaire.json fehlt.');process.exit(2);}
 const v=JSON.parse(fs.readFileSync(p,'utf8'));
 const aus=new Map();
 for(const t of v)for(const w of t[5]){
  const roh=String(w[SPALTE[spr]]||'').trim();
  if(!roh)continue;
  if(!aus.has(roh))aus.set(roh,t[0]);
  /* Mehrere Bedeutungen stehen mit Strichpunkt nebeneinander. Die
     Muttersprachseite spricht nur die erste - ddDeList(d)[0] -, und der
     Dateiname richtet sich nach dem gesprochenen Text. Beide Formen
     werden darum aufgenommen. */
  const erst=roh.split(';')[0].trim();
  if(erst&&!aus.has(erst))aus.set(erst,t[0]);}
 return aus;}

async function holen(text,spr){
 const r=await fetch(VERMITTLER+'/tts',{method:'POST',
  headers:{'content-type':'application/json',origin:HERKUNFT},
  body:JSON.stringify({text:text.slice(0,400),spr:spr})});
 if(r.status===429)throw new Error('Tagesgrenze erreicht');
 if(!r.ok){let d='';try{d=JSON.stringify(await r.json());}catch(_){}
  throw new Error('HTTP '+r.status+' '+d.slice(0,120));}
 const b=Buffer.from(await r.arrayBuffer());
 if(b.length<400)throw new Error('Antwort zu klein: '+b.length+' Byte');
 return b;}

/* Das Verzeichnis haelt fest, welcher Text in welcher Datei steckt. Es
   wird ergaenzt, nicht neu geschrieben: es fuehrt auch Eintraege, die
   nicht aus dem Wortschatz stammen. */
function verzeichnis(spr){
 const p=path.join(WURZEL,spr+'_audio_manifest.json');
 const alt=fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):[];
 const da=new Set(alt.map(x=>String(x[spr])));
 let neu=0;
 for(const w of woerter(spr).keys()){
  if(da.has(w))continue;
  if(!fs.existsSync(path.join(WURZEL,'audio',spr,fnv1a(w)+'.mp3')))continue;
  alt.push({[spr]:w,say:lesbar(w,spr),file:fnv1a(w)+'.mp3',quelle:'DDV'});neu++;}
 alt.sort((a,b)=>String(a[spr]).localeCompare(String(b[spr]),'de'));
 fs.writeFileSync(p,JSON.stringify(alt,null,1)+'\n');
 console.log(spr+'_audio_manifest.json: '+alt.length+' Eintraege, '+neu+' neu');}

(async()=>{
 const spr=process.argv[2]||'fr';
 if(!SPALTE[spr]&&SPALTE[spr]!==0){console.error('Sprache fr, de oder en.');process.exit(2);}
 if(process.argv.includes('--verzeichnis'))return verzeichnis(spr);
 const machen=process.argv.includes('--machen');
 const ordner=path.join(WURZEL,'audio',spr);
 fs.mkdirSync(ordner,{recursive:true});
 const alle=woerter(spr);
 const fehlend=[...alle.keys()].filter(w=>!fs.existsSync(path.join(ordner,fnv1a(w)+'.mp3')));
 console.log(spr+': '+alle.size+' Eintraege, '+fehlend.length+' ohne Aufnahme');
 if(!machen){
  fehlend.slice(0,30).forEach(w=>console.log('   '+fnv1a(w)+'  '+w));
  if(fehlend.length>30)console.log('   ... und '+(fehlend.length-30)+' weitere');
  return;}
 let gut=0,schlecht=0;const pannen=[];
 for(let i=0;i<fehlend.length;i++){
  const w=fehlend[i];const ziel=path.join(ordner,fnv1a(w)+'.mp3');
  try{
   const b=await holen(lesbar(w,spr),spr);
   fs.writeFileSync(ziel,b);gut++;
   if((i+1)%25===0)console.log('   '+(i+1)+' von '+fehlend.length+' ('+gut+' gut, '+schlecht+' schlecht)');
  }catch(e){
   schlecht++;pannen.push(w+': '+e.message);
   if(/Tagesgrenze/.test(e.message)){console.log('   Abbruch bei '+(i+1)+': '+e.message);break;}}
  await new Promise(r=>setTimeout(r,200));}
 console.log('fertig: '+gut+' erzeugt, '+schlecht+' misslungen');
 pannen.slice(0,15).forEach(x=>console.log('   '+x));
})();
