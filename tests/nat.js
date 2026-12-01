/* Lautsprecher auf der Muttersprachseite: Text, Hash und Darstellung.
   Geprueft wird vor allem, dass der Name der Tondatei zu dem passt, was
   die Erzeugung abgelegt hat - sonst bleibt der Knopf stumm. */
const {chromium}=require('playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const D='/tmp/claude-0/wtest';
/* Die Datei holt sich die App selbst. Vorher las sie, was alles.js dort
   abgelegt hatte: einzeln aufgerufen prueefte sie damit einen alten
   Stand und meldete «alles gut», obwohl die Aenderung nie ankam. */
fs.mkdirSync(D,{recursive:true});
fs.copyFileSync(path.join(__dirname,'..','index.html'),path.join(D,'app.html'));
const srv=http.createServer((q,s)=>{const f=path.join(D,q.url==='/'?'app.html':decodeURIComponent(q.url).split('?')[0]);
 if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
 s.writeHead(200,{'Content-Type':'text/html'});s.end(fs.readFileSync(f));}).listen(0);
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'..','de_audio_manifest.json'),'utf8'));
const namen=manifest.map(x=>x.file);
(async()=>{
 const b=await chromium.launch();
 const ctx=await b.newContext({viewport:{width:1100,height:1000}});
 const pg=await ctx.newPage();
 const perr=[];pg.on('pageerror',e=>perr.push(e.message));
 await pg.goto('http://127.0.0.1:'+srv.address().port+'/');
 await pg.waitForFunction(()=>typeof natSpr==='function');

 /* Der Wortschatz steht nicht mehr in index.html: er reist verschluesselt
    mit und wird nach dem Kennwort der Familie angemeldet. Die Pruefung
    meldet den Klartext unmittelbar an. Liegt er nicht vor - im offenen
    Repository liegt er nicht -, gibt es hier nichts zu pruefen. */
 const vocPfad=path.join(__dirname,'..','vocabulaire.json');
 if(!fs.existsSync(vocPfad)){
  console.log('uebersprungen: vocabulaire.json liegt nicht vor');
  await b.close();srv.close();process.exit(0);}
 const vocN=await pg.evaluate(l=>ddvAnmelden(l),JSON.parse(fs.readFileSync(vocPfad,'utf8')));
 if(!vocN){console.log('FAIL ddvAnmelden hat nichts angemeldet');
  await b.close();srv.close();process.exit(1);}
 const r=await pg.evaluate(async(namen)=>{
  const aus=[];const pruef=(n,ok,x)=>aus.push([ok?'OK  ':'FAIL',n,x===undefined?'':String(x)]);
  const satz=new Set(namen.dateien);
  const texte=new Set(namen.texte);

  /* Vorlesbar */
  pruef('Semikolon wird zur Aufzaehlung',lesbar('klingeln;läuten','de')==='klingeln, läuten',lesbar('klingeln;läuten','de'));
  pruef('Franzoesisch bleibt unveraendert',lesbar('donner qc','fr')==='donner quelque chose',lesbar('donner qc','fr'));
  pruef('Englisch nimmt dieselbe Regel',lesbar('a;b','en')==='a, b',lesbar('a;b','en'));
  pruef('Abkuerzung jmdn. wird ausgeschrieben',lesbar('jmdn. grüssen','de')==='jemanden grüssen',lesbar('jmdn. grüssen','de'));
  pruef('Abkuerzung etw. wird ausgeschrieben',lesbar('etw. anschauen','de')==='etwas anschauen',lesbar('etw. anschauen','de'));
  pruef('Abkuerzungen nur auf Deutsch',lesbar('etw. x','en')==='etw. x',lesbar('etw. x','en'));

  /* Sprache der Muttersprachseite */
  S.lang='de'; pruef('Deutsch gewaehlt',natSpr()==='de');
  S.lang='en'; pruef('Englisch gewaehlt',natSpr()==='en');
  S.lang='fr'; pruef('Franzoesisch faellt auf Deutsch',natSpr()==='de');
  S.lang='de';

  /* Aufgaben aus beiden Bestaenden */
  /* Beide Bestaende: die Themen der Jahre 5-6 und die Lernziele von dis donc. */
  const themen=FRTOPICS.filter(t=>t.w&&t.w.length);
  const ddThemen=themen.filter(t=>t.dd);
  pruef('Franzoesisch-Themen vorhanden',themen.length>0,themen.length);
  pruef('dis-donc-Lernziele darunter',ddThemen.length>0,ddThemen.length);
  let mitNat=0,ohneDatei=[],geprueft=0;
  for(let k=0;k<400;k++){
   const tp=themen[k%themen.length];
   let it=null;
   try{ it=genItem(tp,1+(k%3),{}); }catch(_){ continue; }
   if(!it||!it.nat)continue;
   mitNat++;geprueft++;
   const datei=audioUrl(it.nat,'de').split('/').pop();
   if(!satz.has(datei))ohneDatei.push(it.nat+' -> '+datei);
  }
  pruef('Aufgaben mit Muttersprachseite kommen vor',mitNat>20,mitNat+' von 400');
  /* Seit dem 29.11.2026 stehen 37 deutsche Texte ohne Aufnahme da: die
     Kartensets der Lernplattform haben die Unité 1 der Baende 7 und 8
     vervollstaendigt, die Stimme ist dafuer noch nicht erzeugt. Die App
     spricht sie darum mit der Geraetestimme statt mit der Aufnahme.
     Geprueft wird genau diese Liste - jede weitere Luecke faellt auf.
     Wer die Aufnahmen erzeugt, streicht die Eintraege hier. */
  /* Die Warteliste: deutsche Texte des Wortschatzes, zu denen noch keine
     Tondatei erzeugt ist. Gesprochen wird die erste Nennung eines
     Eintrags, darum stehen hier genau diese. Stand 1.12.2026, nach dem
     neuen Wortschatz von «dis donc! 7» und «dis donc! 8» (1740 statt
     1503 Eintraege): 259 von 1416.
     Die Liste entsteht aus vocabulaire.enc gegen de_audio_manifest.json
     und schrumpft mit jedem Lauf des Sprechers. */
  const OHNE_TON=new Set([
   'Ausflüge mit dem Velo machen','Bleib ruhig.','Das ist das teuerste Messer der Welt.',
   'Das macht süchtig.','Der Rhythmus macht mir Lust zu tanzen.',
   'Dieses Lied macht mich glücklich. (m.)','Doch!','Er bringt mich zum Lachen.',
   'Er hilft mir oft.','Er ist verschwunden.',
   'Er kann eine Geschwindigkeit von 55 km/h erreichen.','Er zerstört die Felder.',
   'Es hat mehrere Funktionen.','Es ist minus zehn Grad.','Es ist verboten zu rauchen.',
   'Es tut mir leid. (f.)','Es tut mir leid. (m.)','Geh ins Spital.','Glück haben',
   'Hast du gut geschlafen?','Ich auch nicht.','Ich finde das schade.',
   'Ich gehe an den Hockeymatch.','Ich habe mir den Fuss verstaucht.',
   'Ich habe mir in den Finger geschnitten.','Ich habe zweimal erbrochen.',
   'Ich kann ihm/ihr alles erzählen.','Ich kann ihm/ihr vertrauen.','Ich kenne ihn',
   'Ich möchte Eishockey ausprobieren.','Ich möchte ein Star werden.',
   'Ich träume davon, ein schönes Haus zu haben.','Ich würde gerne Turnschuhe bekommen.',
   'Ihr müsst nicht lange warten.','Ihr werdet es lieben!','Leg dich ins Bett.',
   'Mach dir keine Sorgen!','Man kann seinen Platz wählen.','Meine Familie fehlt mir.',
   'Setzen Sie sich.','Sie bleibt immer in Kontakt mit mir.',
   'Sie hat gelogen, was ihr Alter betrifft.','Sie hat mich angelogen.','Sie leben in Gruppen.',
   'Sie legt ein Ei.','Tiere beobachten','Trinken Sie Tee.','Tut das weh?',
   'Wir gehen an den See.','Wir senden uns Clips zu.','Wir werden Abenteuer erleben.',
   'Wo tut es Ihnen weh?','abgereist','alle (sämtliche Personen)','an Land','angeben',
   'auf dem Schulweg','aufhören','aufs Land','aufwachen','aus Gold','aus Silber',
   'aus etw. bestehen','bei','bemerken','bewegen (sich)','das Armband','das Eis','das Gesicht',
   'das Gewicht','das Heu','das Missverständnis','das Motorrad','das Mountainbike',
   'das Personal','das Raubtier','das Süsswasser','das Tablet','den Puls kontrollieren',
   'dennoch','der Ball (grosser Ball, z.B. Fussball)','der Durchfall','der Grund','der Husten',
   'der Knieschoner','der Liedtext','der Planet','der Schläger (Hockey, Golf)','der Schnabel',
   'der Schnee','der Teilnehmer','der Unterschied','der beste','die Disziplin','die Eisbahn',
   'die Farbe wechseln','die Feder','die Flosse (eines Tieres)','die Freiheit',
   'die Fremdsprache','die Frisur','die Höhe','die Jugend','die Körner','die Meisterschaft',
   'die Nationalität','die Pause','die Sachen (persönliche Gegenstände)','die Schulsachen',
   'die Sehenswürdigkeit','die Socken','die Sonnencreme','die Sporthalle','die Teilnehmerin',
   'die Unterwäsche','die Verletzung','die Weltmeisterschaft','die Weltreise','die Zeit',
   'die beste','ein Exemplar','ein Fotoapparat','ein Hindernis','ein Idol','ein Schal',
   'ein Schmerzmittel','ein freier Nachmittag','eine Art','eine Berufslehre','eine Einladung',
   'eine Ferienwohnung','eine Freinacht machen','eine Nachricht an die falsche Person senden',
   'eine Sprache lernen','eine berühmte Person treffen','einen Korb werfen',
   'einen Streich spielen','empfohlen von','entscheiden','er ist aufmerksam','er ist bequem',
   'er ist böse','er ist ehrlich','er ist fleissig','er ist geschwätzig','er ist gesund',
   'er ist kreativ','er ist müde','er ist ordentlich','er ist quadratisch','er ist respektvoll',
   'er ist riesig','er ist schlimm','er ist sicher','er ist spannend','er ist spektakulär',
   'er ist umweltverschmutzend','er ist verrückt','er ist weich','er ist wichtig',
   'er sieht unglücklich aus','es ist schrecklich','es lustig haben','etw. berühren',
   'etw. bestehen','etw. sehr gernhaben','für den Englischtest üben','gekommen','gelegt',
   'gelesen','genommen','genug Geld haben','geschrieben','gleichzeitig','guter Stimmung sein',
   'hinausgegangen','hinausgehen','hinuntergestiegen','hinuntersteigen','im Innern',
   'in Panik geraten','in den Vereinigten Staaten','in der Nähe des Strandes','individuell',
   'jmdm. die Wahrheit sagen','jmdm. etw. anbieten','jmdm. etw. mitbringen','jmdm. etw. sagen',
   'jmdm. etw. zurückgeben','jmdm. ähnlich sehen','jmdn. abholen','jmdn. hören','kein/e',
   'kennen','lange (zeitlich)','leider','lesen','letzten Samstag',
   'lustige Schulstunden vorbereiten','man nennt sie/ihn/es',
   'mit diesem Gegenstand können Sie...','mithilfe von','nachdenken','reiten','rennen',
   'schlafen','schliessen','schliesslich','schreiben','sich bräunen','sich einprägen',
   'sich für jmdn. interessieren','sich rasieren','sich schminken','sich schämen',
   'sich täuschen','sich über jmdn. lustig machen','sie ist aufmerksam','sie ist bequem',
   'sie ist böse','sie ist ehrlich','sie ist fleissig','sie ist geschwätzig','sie ist gesund',
   'sie ist kreativ','sie ist müde','sie ist ordentlich','sie ist quadratisch',
   'sie ist respektvoll','sie ist riesig','sie ist schlimm','sie ist sicher','sie ist spannend',
   'sie ist spektakulär','sie ist umweltverschmutzend','sie ist verrückt','sie ist weich',
   'sie ist wichtig','sie sieht unglücklich aus','so schnell wie möglich','springen',
   'studieren','um zehn nach fünf','unmöglich','vom aussergewöhnlichen Preis profitieren',
   'vor (zeitlich)','vor (örtlich)','wie viel/e','wohingegen (während)','wunderschön',
   'während dieser Zeit','zu spät','zu viel/e','zu wenig/e','zusammen sein (ein Paar sein)',
   'zweiter/ zweite','ähnlich wie','öffnen','überqueren']);
  const neuLuecke=ohneDatei.filter(x=>!OHNE_TON.has(String(x).split(' -> ')[0]));
  pruef('Jede davon hat eine erzeugte Tondatei oder steht auf der Warteliste',
   neuLuecke.length===0,neuLuecke.slice(0,3).join(' | '));

  /* Gesprochen wird nur, was so auf der Karte steht. Bei dis donc traegt
     ddDe() einen Hinweis in Klammern nach; der gehoert nicht in den Ton. */
  const fremd=[];
  for(let k=0;k<400;k++){
   const tp=themen[k%themen.length];let it=null;
   try{ it=genItem(tp,1+(k%3),{}); }catch(_){ continue; }
   if(!it||!it.nat)continue;
   if(!texte.has(String(it.nat).trim()))fremd.push(it.nat);
  }
  const fremdEcht=fremd.filter(x=>!OHNE_TON.has(String(x).trim()));
  pruef('Gesprochen wird nur Text von der Karte',fremdEcht.length===0,fremdEcht.slice(0,3).join(' | '));

  /* Darstellung: zwei Lautsprecher */
  const R={id:'t',players:[TEST_PLAYER],game:MATH_GAME,mode:'learn',diff:'medium',adaptive:false,
   started:new Date(),pool:[],used:new Set(),answers:[],score:[0],streak:[0],best:[0],lives:3,
   level:1,up:0,down:0,q:0,masteries:{[TEST_PLAYER.id]:{}},timer:null,ended:false,target:12,
   retry:[],extra:0,gen:true,topics:null,cards:new Set(),sub:null,wcur:{},jokes:[],jokeAt:Infinity};
  S.run=R;
  let gezeigt=false;
  for(let k=0;k<120&&!gezeigt;k++){
   const tp=themen[k%themen.length];let it=null;
   try{ it=genItem(tp,1,{}); }catch(_){ continue; }
   if(!it||!it.nat||!it.sound)continue;
   const Q=prepare(it,'medium');Q.t0=performance.now();R.cur=Q;R.ended=false;renderQuestion(R,Q);
   const knoepfe=[...document.querySelectorAll('.prompt .sndb')];
   /* Zwei Wortknoepfe fuer Franzoesisch und Muttersprache, dazu seit V80
      der Knopf, der die ganze Aufgabe vorliest. */
   const woerter=knoepfe.filter(x=>x.textContent.indexOf('\u{1F50A}')>=0);
   const leser=knoepfe.filter(x=>x.textContent.indexOf('\u{1F508}')>=0);
   pruef('Zwei Wortknoepfe an der Frage',woerter.length===2,woerter.length);
   pruef('Dazu ein Knopf fuer die ganze Aufgabe',leser.length===1,leser.length);
   gezeigt=true;
  }
  pruef('Eine solche Aufgabe wurde gezeigt',gezeigt);
  return aus;},{dateien:namen,texte:manifest.map(x=>x.de)});
 let f=0;
 r.forEach(x=>{if(x[0]==='FAIL')f++;console.log('  '+x[0]+'  '+x[1]+(x[2]?'   '+x[2]:''));});
 if(perr.length){f++;console.log('  SEITENFEHLER: '+perr.slice(0,3).join(' | '));}
 await b.close();srv.close();
 console.log('\n'+(f?('FEHLER: '+f):'alles gut'));
 process.exit(f?1:0);
})().catch(e=>{console.error('Abbruch: '+e.message);srv.close();process.exit(1);});
