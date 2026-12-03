/* Sprachpruefung fuer die Zeichnungen.

   Kein Satz und keine Ueberschrift beginnt mit einem W-Wort, ausser es
   wird wirklich gefragt und der Satz endet mit einem Fragezeichen.
   Dazu: kein scharfes s, keine deutschen Anfuehrungszeichen, keine
   ae/oe/ue-Behelfsschreibung im Fliesstext. Der <title> ist von der
   Umlautregel ausgenommen, er dient der Vorlesefunktion. */
const fs=require('fs'),path=require('path');
const D=__dirname;
const W=/^(Warum|Wenn|Was|Wer|Wo|Wie|Wann|Welche[rsnm]?|Worum|Weshalb|Wem|Wen|Wobei|Womit|Wodurch|Woraus|Wofür|Why|When|What|Who|Where|How|Which|Whom|Whose)\b/;
const ERLAUBT=new Set(['true','value','destruent','destruenten','konstituenten','neue','neuen','neuer','neues','blaue','blauen','graue','grauen',
 'zuerst','zuerkannt','duell','duett','poet','poesie','aerosol','israel','michael','raphael','samuel','manuel','archaeopteryx','archaeen','palaeozoikum']);
/* Woerter auf -uell (aktuell, individuell, visuell) sind keine Behelfsschreibung. */
const ERLAUBT_ENDE=['uell','uelle','uellen','uelles','ueller','uerst'];
const dateien=process.argv.slice(2).length?process.argv.slice(2)
  :fs.readdirSync(D).filter(f=>f.endsWith('.svg')).sort();
let schlecht=0;
for(const f of dateien){
 const roh=fs.readFileSync(path.join(D,f),'utf8');
 const fehler=[];
 const texte=[...roh.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(m=>m[1]
   .replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').trim()).filter(Boolean);
 /* Der <title> traegt die Vorlesefassung und faellt unter dieselbe
    Satzanfangsregel wie die sichtbare Schrift. */
 const titel=[...roh.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/g)].map(m=>m[1].trim()).filter(Boolean);
 for(const t of titel){
  for(const satz of t.split(/(?<=[.!?])\s+/)){
   const s=satz.trim();
   if(s&&W.test(s)&&!s.endsWith('?'))fehler.push('W-Wort im <title>: «'+s.slice(0,48)+'»');
  }
  if(/ß/.test(t))fehler.push('scharfes s im <title>: '+t.slice(0,40));
 }
 for(const t of texte){
  for(const satz of t.split(/(?<=[.!?])\s+/)){
   const s=satz.trim();
   if(!s)continue;
   if(W.test(s)&&!s.endsWith('?'))fehler.push('W-Wort am Anfang: «'+s.slice(0,48)+'»');
  }
  if(/ß/.test(t))fehler.push('scharfes s: '+t.slice(0,40));
  if(/[„“]/.test(t))fehler.push('deutsche Anführungszeichen: '+t.slice(0,40));
  for(const w of t.match(/[A-Za-zÄÖÜäöü]+/g)||[]){
   const lw=w.toLowerCase();
   if(ERLAUBT.has(lw)||ERLAUBT_ENDE.some(e=>lw.endsWith(e)))continue;
   if(/(?<![aeiq])(ae|oe|ue)/.test(lw)&&!/[äöü]/.test(w))
    fehler.push('Behelfsschreibung statt Umlaut: '+w);
  }
 }
 if(fehler.length){schlecht++;console.log('FAIL '+f);
  [...new Set(fehler)].forEach(x=>console.log('       '+x));}
 else console.log('OK   '+f+'  ('+texte.length+' Texte)');
}
console.log(schlecht?('FAIL '+schlecht+' von '+dateien.length):('OK alle '+dateien.length));
process.exit(schlecht?1:0);
