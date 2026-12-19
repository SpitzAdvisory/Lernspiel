/* Der Vermittler liegt genau einmal im Projekt.
   Bis zum 19.11.2026 lag er zweimal: unter docs/ die gepflegte Fassung,
   unter worker/ die, die der Arbeitslauf an Cloudflare schickt. Die
   zweite war drei Aenderungen im Rueckstand - drei alte Stimmen statt
   der einen, kein Weg /agent, kein Ziffern-Auftrag. Ein Knopfdruck
   haette den laufenden Vermittler zurueckgedreht und das Sprechen
   abgestellt. Die Doppelung ist aufgeloest; worker/worker.js ist die
   einzige Fassung, und der Bauplan daneben liefert sie aus.

   Diese Pruefung haelt das fest. Sie braucht keinen Browser. */
const fs=require('fs'),path=require('path');
const W=path.join(__dirname,'..');
const VERMITTLER=path.join(W,'worker','worker.js');
const BAUPLAN=path.join(W,'worker','wrangler.toml');
const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);

const da=[VERMITTLER,BAUPLAN].every(f=>fs.existsSync(f));
pruef('Der Vermittler und sein Bauplan liegen im Projekt',da);
if(!da){
 for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
 console.log('NICHT BESTANDEN: 1');process.exit(1);}

const q=fs.readFileSync(VERMITTLER,'utf8');

/* ---------- Nur eine Fassung ----------
   Gesucht wird nicht nach einem Dateinamen, sondern nach dem Inhalt:
   eine Kopie unter einem anderen Namen waere genauso schaedlich. */
const KENNZEICHEN="const OCR_SYSTEM = 'You read handwriting";
const UEBERGEHEN=new Set(['.git','node_modules','.github']);
const treffer=[];
(function suche(ordner){
 for(const e of fs.readdirSync(ordner,{withFileTypes:true})){
  if(UEBERGEHEN.has(e.name))continue;
  const p=path.join(ordner,e.name);
  if(e.isDirectory()){suche(p);continue;}
  if(!e.isFile())continue;
  if(!/\.(js|mjs|cjs|ts|txt|md)$/i.test(e.name))continue;
  if(p===path.join(__dirname,'vermittler.js'))continue;
  if(fs.statSync(p).size>400000)continue;
  if(fs.readFileSync(p,'utf8').indexOf(KENNZEICHEN)>=0)
   treffer.push(path.relative(W,p).replace(/\\/g,'/'));}})(W);
pruef('Der Vermittler steht nur an einer Stelle',
 treffer.length===1&&treffer[0]==='worker/worker.js',treffer.join(', ')||'keine');

/* ---------- Der Bauplan zeigt darauf ---------- */
const plan=fs.readFileSync(BAUPLAN,'utf8');
pruef('Der Bauplan liefert worker.js aus',/^\s*main\s*=\s*"worker\.js"\s*$/m.test(plan));
pruef('Der Bauplan traegt den Namen des laufenden Vermittlers',
 /^\s*name\s*=\s*"spitz-lernen"\s*$/m.test(plan));

/* ---------- Was am 19.11. gefehlt hat ---------- */
const WEGE=['/stt','/ocr','/tts','/frage','/agent'];
for(const w of WEGE)
 pruef('Der Weg '+w+' steht im Verteiler',
  q.indexOf("url.pathname === '"+w+"'")>=0);

pruef('Der Ziffern-Auftrag ist da',/const OCR_ZIFFERN = '/.test(q));
pruef('Der Stundenplan-Auftrag ist da',/const OCR_STUNDENPLAN = '/.test(q));
/* Fuenf Modi teilen sich /ocr: Handschrift, Ziffern, der Stundenplan,
   die Pruefung und das Uebungsmaterial. Welcher gilt, entscheidet der
   Vermittler, nicht die Seite - ein Auftrag aus dem Browser waere ein
   Auftrag aus fremder Hand. */
pruef('Der Auftrag wird im Vermittler gewaehlt',
 /const auftrag = plan \? OCR_STUNDENPLAN/.test(q)
 &&/\(modus === 'ziffern' \? OCR_ZIFFERN : OCR_SYSTEM\);/.test(q));
pruef('Er wird an /ocr benutzt',/system: auftrag,/.test(q));
pruef('Die langen Antworten bekommen mehr Platz',/max_tokens: gross \? 3000 : 200,/.test(q));
pruef('Auch die Anrede an das Modell unterscheidet die Faelle',
 /'Read the timetable\.'/.test(q)&&/'Read the digits\.'/.test(q)&&/'Read the handwriting\.'/.test(q));
pruef('Der Stundenplan-Auftrag verbietet das Erfinden',
 /Do not invent lessons, rooms or teachers/.test(q));
pruef('Er nennt die drei Niveaus',/G, M or E/.test(q));

/* Der Weg /frage traegt zwei Auftraege: die Hilfe zur Aufgabe und die
   Frage zur App. Beide stehen im Vermittler, nicht in der Seite. */
pruef('Der Auftrag zur App ist da',/const APP_SYSTEM = '/.test(q));
pruef('Er verbietet jede Zusage ueber Aenderungen',
 /Never promise a change, a new feature or a fix/.test(q));
pruef('Er verbietet das Erfinden von Knoepfen und Schirmen',
 /Never invent a button, a screen or a setting/.test(q));
pruef('Er verlangt ein Eingestaendnis statt einer Erfindung',
 /If you do not know, say so/.test(q));
pruef('Der Modus entscheidet im Vermittler',
 /const zurApp = \(ein && ein\.modus\) === 'app';/.test(q));
pruef('Die Frage zur App bekommt mehr Platz',
 /max_tokens: zurUebung \? 400 : zurApp \? 300 : 120,/.test(q));
pruef('Die Hilfe zur Aufgabe bleibt bei zwei Saetzen',
 /\(zurApp \|\| zurUebung\) \? txt\.slice\(0, 700\) : zweiSaetze\(txt\)/.test(q));

/* Die fotografierte Pruefung. Der Auftrag muss das Rechnen und das
   Umdeuten ausdruecklich verbieten: eine erfundene Note im Notenblatt
   eines Kindes waere schlimmer als ein leeres Feld. */
pruef('Der Auftrag zur Pruefung ist da',/const OCR_PRUEFUNG = '/.test(q));
pruef('Er verbietet das Rechnen einer Note',/NEVER compute a grade/.test(q));
pruef('Er verbietet das Umrechnen eines Praedikats',
 /NEVER convert a predicate such as "Erwartungen erfuellt"/.test(q));
pruef('Er verlangt das leere Feld statt einer Schaetzung',
 /An empty field is correct; a guessed one is not/.test(q));
pruef('Er nennt die Bereiche mit ihren Punkten',/"bereiche" are the parts of the test/.test(q));

/* Das Nachrechnen der Korrektur. Es darf nur auf Sichtbares bauen und
   nie auf Grosszuegigkeit. */
pruef('Er verlangt Zweifel nur auf Belege',
 /Put an entry here only on evidence visible on the sheet/.test(q));
pruef('Er verbietet den Zweifel aus Grosszuegigkeit',
 /Never add an entry because you would have marked more generously/.test(q));
pruef('Die leere Liste ist die normale Antwort',
 /An empty list is the normal answer and the correct one/.test(q));

/* Das Uebungsmaterial und die Vorbereitung. */
/* Die Handschrift-Erkennung muss den Akzent als fertiges Zeichen
   liefern. Johannes schrieb «être» von Hand und bekam ein Kreuz. */
pruef('Der Akzent kommt als fertiges Zeichen zurueck',
 /write every accented letter as a single precomposed character/.test(q));

pruef('Der Auftrag zum Material ist da',/const OCR_MATERIAL = '/.test(q));
pruef('Das Material wird abgeschrieben, nicht geloest',
 /Do not solve the exercises/.test(q));
pruef('Unleserliches bleibt unleserlich',
 /write \[unleserlich\] in its place rather than guessing/.test(q));
pruef('Der Auftrag zur Vorbereitung ist da',/const UEBUNG_SYSTEM = '/.test(q));
pruef('Geuebt wird nur am eigenen Stoff',
 /You work ONLY from the material the child gives you/.test(q));
pruef('Kein erfundener Stoff',
 /Never invent content that is not in that material/.test(q));
pruef('Eine Frage nach der anderen',/Ask ONE question at a time/.test(q));
pruef('Ein Tipp vor der Antwort',
 /do not give the answer at once: give one hint/.test(q));
pruef('Kein Spott und kein Vergleich',
 /Never mock, never compare the child to anyone/.test(q));
pruef('Die vier Modi des Lesens sind getrennt',
 /material \? OCR_MATERIAL/.test(q)&&/pruefung \? OCR_PRUEFUNG/.test(q));

/* Eine Stimme fuer alle drei Sprachen, von Johannes ausgesucht. */
const st=q.match(/const STIMMEN = \{([^}]+)\}/);
const stimmen=st?(st[1].match(/'([^']+)'/g)||[]).map(x=>x.slice(1,-1)):[];
pruef('Drei Sprachen tragen eine Stimme',
 stimmen.length===3&&new Set(stimmen).size===1,stimmen.join(', '));

/* Ein Schluessel gehoert ins Konto, nie in den Quelltext. */
pruef('Kein Schluessel steht im Klartext',
 !/sk-ant-|xi-[A-Za-z0-9]{20}/i.test(q));
pruef('Die Schluessel kommen aus der Umgebung',
 /env\.ANTHROPIC_KEY/.test(q)&&/env\.ELEVEN_KEY/.test(q));

for(const [s,n,x] of aus)console.log(s+' '+n+(x?'  ['+x+']':''));
const schlecht=aus.filter(x=>x[0]==='FAIL').length;
console.log(schlecht?'NICHT BESTANDEN: '+schlecht:'bestanden: '+aus.length+' Pruefungen');
process.exit(schlecht?1:0);
