/* Stehende Regressionspruefung: spielt alle Pruefdateien gegen die
   aktuelle app.html und meldet eine Zeile je Datei. Aufruf:
   node alles.js            - alle Dateien
   node alles.js stellen    - nur die, deren Name das Wort enthaelt      */
const {execFileSync}=require('child_process');
const fs=require('fs'),path=require('path');
const D=__dirname;
const filter=process.argv[2]||'';
const dateien=fs.readdirSync(D)
 .filter(f=>f!=='alles.js'&&f.endsWith('.js'))
 .filter(f=>!filter||f.includes(filter)).sort();
/* Die Pruefdateien reichen die Seite nicht selbst aus, sondern bedienen
   sich aus einem festen Ordner. Wird dort eine alte Fassung liegen
   gelassen, melden alle Pruefungen "bestanden" - gegen die alte Datei.
   Darum wird hier kopiert und der Abgleich hinterher nachgewiesen. */
const WEB='/tmp/claude-0/wtest';
/* Geprueft wird immer die Fassung im Projekt, nicht eine Kopie daneben. */
const quelle=[path.join(D,'..','index.html'),path.join(D,'app.html')]
 .find(f=>fs.existsSync(f));
if(!quelle){console.error('Keine index.html gefunden.');process.exit(2);}
fs.mkdirSync(WEB,{recursive:true});
fs.copyFileSync(quelle,path.join(WEB,'app.html'));
const pruefsumme=f=>require('crypto').createHash('sha256')
 .update(fs.readFileSync(f)).digest('hex').slice(0,12);
const hQ=pruefsumme(quelle), hW=pruefsumme(path.join(WEB,'app.html'));
if(hQ!==hW){console.error('Kopie stimmt nicht: '+hQ+' gegen '+hW);process.exit(2);}

let schlecht=0;
/* Die Versionsnummer steht im Kopf der App und wurde schon einmal
   vergessen - sie gehoert darum in jede Ausgabe. */
const ver=(fs.readFileSync(quelle,'utf8').match(/const APPVER='([^']+)'/)||[])[1]||'?';
console.log('Pruefe '+dateien.length+' Dateien gegen '+path.basename(quelle)+' ('+
 (fs.statSync(quelle).size/1024|0)+' KB, '+hQ+', '+ver+')\n');
for(const f of dateien){
 let ausgabe='';
 /* Ein Abbruch ohne eine Zeile Ausgabe ist meist keiner: der Lauf
    startet 61 Browser nacheinander, und gelegentlich kommt einer nicht
    hoch. Am 30.11. fielen in zwei Laeufen hintereinander vier
    verschiedene Dateien aus, jede einzeln in Sekunden gruen. Darum ein
    zweiter Versuch - und die Wiederholung steht in der Zeile, damit
    ein echter Wackelkandidat nicht unter den Tisch faellt. */
 let wiederholt=false;
 const einmal=()=>{try{return {aus:execFileSync('node',[path.join(D,f)],
   {encoding:'utf8',timeout:240000,cwd:D}),fehler:null};}
  catch(e){return {aus:null,fehler:e};}};
 let lauf=einmal();
 if(lauf.fehler&&!(lauf.fehler.stdout||'').trim()){wiederholt=true;lauf=einmal();}
 if(!lauf.fehler)ausgabe=lauf.aus;
 else{const e=lauf.fehler;
  /* Der Fehler selbst wurde frueher weggeworfen. Zwei Abbrueche am
     20.11. meldeten darum nur "[Abbruch]" ohne ein Wort dazu, obwohl
     beide Dateien einzeln in Sekunden durchliefen. Signal, Code und
     Meldung gehoeren in die Zeile - sonst ist ein Abbruch nicht zu
     untersuchen, und der Satz taugt nicht als Tor zur Auslieferung. */
  const grund=[e.signal?'Signal '+e.signal:null,
   (e.status!==undefined&&e.status!==null)?'Code '+e.status:null,
   e.code?String(e.code):null,
   (e.message||'').split('\n')[0].slice(0,80)||null].filter(Boolean).join(', ');
  /* Die Pruefdatei meldet ihren eigenen Grund auf stderr, meist als
     "Abbruch: ...". Der ging bisher verloren: er stand zwar in der
     Ausgabe, traf aber keines der Fehlermuster weiter unten und wurde
     darum nie gezeigt. Am 19.12. meldete frag.js so nur "[Abbruch]
     Code 1, Command failed", und ob die Fassung oder der Laeufer schuld
     war, liess sich erst durch einen zweiten Lauf entscheiden. Die
     letzten Zeilen von stderr gehoeren darum in die Ausgabe; die
     Zeilen eines Stapelabzugs ("at ...") bleiben draussen, sie sagen
     hier nichts. */
  const eigen=(e.stderr||'').split('\n').map(z=>z.trim())
   .filter(z=>z&&!/^at\s/.test(z)&&!/^[\^~]+$/.test(z)&&!/^Node\.js v/.test(z)).slice(-4);
  ausgabe=(e.stdout||'')+(e.stderr||'')+'\n[Abbruch] '+grund
   +eigen.map(z=>'\n[Grund] '+z.slice(0,400)).join('');}
 if(wiederholt&&!/\[Abbruch\]/.test(ausgabe))ausgabe+='\n[wiederholt] der erste Versuch kam nicht hoch';
 const zeilen=ausgabe.trim().split('\n');
 const fehler=zeilen.filter(z=>/^FAIL|NICHT BESTANDEN|SEITENFEHLER|\[Abbruch\]/.test(z));
 const ok=!fehler.length;
 if(!ok)schlecht++;
 console.log((ok?(wiederholt?'  bestanden* ':'  bestanden  '):'  GEFALLEN   ')+f.padEnd(18)+
  (ok?zeilen.filter(z=>/^\s*OK/.test(z)).length+' Pruefungen'+(wiederholt?'  (zweiter Versuch)':'')
     :fehler.slice(0,2).join(' / ').slice(0,140)));
 /* Ein Abbruch bekommt seine Begruendung darunter, ungekuerzt auf 400
    Zeichen je Zeile. Die Zusammenfassung oben bleibt eine Zeile je
    Datei, damit die Tabelle lesbar bleibt. */
 if(!ok)for(const g of zeilen.filter(z=>/^\[Grund\]/.test(z)))
  console.log('             '+g);
}
console.log('\n'+(schlecht?schlecht+' Datei(en) gefallen':'Alles bestanden'));
process.exit(schlecht?1:0);
