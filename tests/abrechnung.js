/* Prueft tools/abrechnung.js: die Monatsabrechnung aus Profilen und
   Protokollen, ohne Browser. */
const fs=require('fs'),os=require('os'),path=require('path');
const {abrechnen,text,alterJahre,vormonat,spanne}=require('../tools/abrechnung.js');

let n=0,schlecht=0;
function ok(was,b){n++;if(!b){schlecht++;console.log('  FEHLT: '+was);}}
function gleich(was,a,b){n++;if(a!==b){schlecht++;console.log('  FEHLT: '+was+' — '+JSON.stringify(a)+' statt '+JSON.stringify(b));}}

const ordner=fs.mkdtempSync(path.join(os.tmpdir(),'abr-'));
fs.mkdirSync(path.join(ordner,'logs'));

const jetzt=new Date('2026-12-01T08:00:00');
const vm=vormonat(jetzt);
gleich('Vormonat',vm.m,'2026-11');
gleich('erster Tag',vm.von,'2026-11-01');
gleich('letzter Tag',vm.bis,'2026-11-30');
gleich('Spanne Februar',spanne('2024-02').bis,'2024-02-29');

const profile=[
 {id:'joh',name:'Johannes',geb:'2014-03-04',
  noten:[{d:'2026-11-12',fach:'Mathematik',note:5,gewicht:2},
         {d:'2026-11-20',fach:'Deutsch',note:4.5,gewicht:1},
         {d:'2026-10-02',fach:'Deutsch',note:3,gewicht:1}]},
 {id:'val',name:'Valentin',geb:'2016-07-19'},
 {id:'fel',name:'Felix',geb:'2019-05-30'},
 {id:'ari',name:'Ariana'}];
fs.writeFileSync(path.join(ordner,'profiles.json'),JSON.stringify(profile));

function log(id,pid,tag,gold,mehr){
 const l={id,started:tag+'T17:00:00.000Z',
  players:[Object.assign({id:pid,name:pid,gold},mehr||{})]};
 fs.writeFileSync(path.join(ordner,'logs',id+'.json'),JSON.stringify(l));}

log('a1','joh','2026-11-03',900);
log('a2','joh','2026-11-04',1200);
log('a3','joh','2026-11-04',300);          /* zweiter Lauf am selben Tag */
log('a4','joh','2026-12-02',500);          /* nach dem Monat */
log('b1','val','2026-11-10',60000);        /* weit ueber der Grenze */
log('c1','fel','2026-11-11',0,{betrug:true});
log('d1','ari','2026-11-11',4000);         /* ohne Geburtsdatum, keine Kasse */

let a=abrechnen(ordner,null,jetzt);
gleich('Monat',a.monat,'2026-11');
gleich('drei Kinder mit Kasse',a.kinder.length,3);
ok('Ariana ohne Kasse',!a.kinder.some(k=>k.id==='ari'));
gleich('aelteste zuerst',a.kinder[0].id,'joh');

const joh=a.kinder.find(k=>k.id==='joh');
gleich('Johannes 12 Jahre',joh.alter,12);
gleich('Wochengrenze 12',joh.grenzeWocheFr,12);
gleich('Monatsgrenze 48000',joh.grenzeMonatMuenzen,48000);
gleich('im Monat verdient',joh.imMonat,2400);
gleich('insgesamt verdient',joh.verdient,2900);
gleich('Uebungstage',joh.tage,2);
gleich('faellig gleich frei',joh.faellig,2900);
gleich('kein Ueberhang',joh.ueberhang,0);
gleich('Notenschnitt November',joh.notenSchnitt,4.83);
gleich('nur Noten des Monats',joh.noten.length,2);

const val=a.kinder.find(k=>k.id==='val');
gleich('Valentin 10 Jahre',val.alter,10);
gleich('Monatsgrenze 40000',val.grenzeMonatMuenzen,40000);
gleich('gedeckelt',val.faellig,40000);
gleich('Ueberhang bleibt',val.ueberhang,20000);

const fel=a.kinder.find(k=>k.id==='fel');
gleich('Felix 7 Jahre',fel.alter,7);
gleich('Felix ohne Muenzen',fel.faellig,0);
gleich('auffaelliger Durchgang',fel.betrug,1);

gleich('Summe',a.summeMuenzen,2900+40000);

/* Ein bereits abgerechneter Monat gibt nichts mehr. */
profile[0].kasse={monate:[{m:'2026-11',muenzen:2400,d:'2026-12-01'}]};
fs.writeFileSync(path.join(ordner,'profiles.json'),JSON.stringify(profile));
a=abrechnen(ordner,null,jetzt);
const joh2=a.kinder.find(k=>k.id==='joh');
gleich('schon abgerechnet',joh2.faellig,0);
ok('Merkmal gesetzt',joh2.schonAbgerechnet===true);
gleich('Rest bleibt stehen',joh2.frei,500);

/* Doppelte Dateien mit derselben Lauf-Kennung zaehlen einmal. */
fs.writeFileSync(path.join(ordner,'logs','b1-kopie.json'),
 fs.readFileSync(path.join(ordner,'logs','b1.json')));
a=abrechnen(ordner,null,jetzt);
gleich('entdoppelt',a.kinder.find(k=>k.id==='val').verdient,60000);

/* Ein anderer Monat laesst sich gezielt abrechnen. */
a=abrechnen(ordner,'2026-10',jetzt);
gleich('Oktober leer',a.summeMuenzen>=0,true);

/* Der Text nennt Namen, Betrag und Kurs. */
const txt=text(abrechnen(ordner,null,jetzt));
ok('Name im Text',/Valentin/.test(txt));
ok('Franken im Text',/CHF 40\.00/.test(txt));
ok('Kurs im Text',/1000 Münzen = CHF 1\.00/.test(txt));
ok('kein scharfes s',txt.indexOf('ß')<0);
ok('Umlaute im Text',/Münzkasse/.test(txt));
ok('kein ae/oe/ue im Text',!/Muenzen|Uebungstag/.test(txt));

fs.rmSync(ordner,{recursive:true,force:true});
console.log(schlecht?(schlecht+' von '+n+' Pruefungen fehlgeschlagen'):(n+' Pruefungen, alles bestanden'));
process.exit(schlecht?1:0);
