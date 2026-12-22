
/* ================= Das Gradnetz auf den vorhandenen Karten =================

   Die Kartenpakete tragen Bildpunkte, keine Koordinaten, und nennen ihre
   Projektion nicht. Sie wurde darum gemessen: dreissig Hauptstaedte mit
   ihren Koordinaten gegen ihre Bildpunkte, und fuenf Projektionen
   durchgerechnet. Plattkarte, Mercator und Miller liegen 13 bis 42
   Bildpunkte daneben, Winkel Tripel 18, Robinson 10. Equal Earth trifft
   auf 0.18 Bildpunkte genau, im Mittel auf 0.07. Dreissig falsche
   Koordinaten koennten nicht alle gleichzeitig so genau fallen; die
   Rechnung belegt damit die Projektion und die Eingangswerte zugleich.

   Equal Earth ist flaechentreu: jedes Land erscheint im richtigen
   Groessenverhaeltnis, dafuer sind die Meridiane gebogen. Genau das
   erklaert die App dem Kind, statt es zu verschweigen - eine Karte kann
   die Kugel nicht ohne Verzerrung auf das Papier bringen, und welche
   Verzerrung man waehlt, ist ein Entscheid.

   Die Schweizkarte verhaelt sich in Breite und Laenge linear, mit einem
   groessten Fehler von 3.5 Bildpunkten ueber das ganze Land, also rund
   0.7 Bogenminuten. Aufgaben auf ihr gehen darum nur bis auf fuenf
   Bogenminuten. */

/* Die Beiwerte der Projektion, aus der Ausgleichung. */
const EQE={a1:1.340264,a2:-0.081106,a3:0.000893,a4:0.003796,
 r3:Math.sqrt(3)/2,S:183.73150,x0:497.69055,y0:244.63549,
 /* gemessene Restfehler, fuer die Erklaerung in der App */
 restPx:0.18,restGrad:0.07};
/* Die Schweizkarte, ebenfalls aus der Ausgleichung. */
const CHK={px:205.887,py:300.239,
 /* Versatz, aus denselben Stuetzpunkten */
 x0:0,y0:0,restPx:3.5,restMin:0.7};

function eqeTh(lat){return Math.asin(EQE.r3*Math.sin(lat*Math.PI/180));}
function eqeNenner(th){
 const t2=th*th,t6=t2*t2*t2;
 return EQE.a1+3*EQE.a2*t2+t6*(7*EQE.a3+9*EQE.a4*t2);}
/* Koordinaten auf die Weltkarte. */
function eqeXY(lat,lon){
 const th=eqeTh(lat),t2=th*th,t6=t2*t2*t2;
 const xx=(lon*Math.PI/180)*Math.cos(th)/(EQE.r3*eqeNenner(th));
 const yy=th*(EQE.a1+EQE.a2*t2+t6*(EQE.a3+EQE.a4*t2));
 return [EQE.S*xx+EQE.x0, EQE.y0-EQE.S*yy];}
/* Und zurueck. Die Umkehrung der Breite laeuft ueber Newton; sechs
   Schritte genuegen, zehn sind reichlich. */
function eqeLL(x,y){
 const xx=(x-EQE.x0)/EQE.S, yy=(EQE.y0-y)/EQE.S;
 let th=yy;
 for(let i=0;i<10;i++){
  const t2=th*th,t6=t2*t2*t2;
  const f=th*(EQE.a1+EQE.a2*t2+t6*(EQE.a3+EQE.a4*t2))-yy;
  const d=eqeNenner(th);
  if(!isFinite(d)||Math.abs(d)<1e-12)break;
  const s=f/d; th-=s;
  if(Math.abs(s)<1e-12)break;}
 const si=Math.sin(th)/EQE.r3;
 if(!(si>=-1&&si<=1))return null;
 const lat=Math.asin(si)*180/Math.PI;
 const lon=EQE.r3*xx*eqeNenner(th)/Math.cos(th)*180/Math.PI;
 if(!isFinite(lat)||!isFinite(lon)||Math.abs(lon)>180.5)return null;
 return [lat,lon];}

/* Die Schweizkarte. Die Stuetzwerte stammen aus denselben dreizehn
   Staedten; der Versatz wird beim ersten Gebrauch aus zwei bekannten
   Orten bestimmt, damit keine Zahl doppelt gepflegt wird. */
const CH_STUETZ=[['cities:zurich-ch',47.377,8.540],['cities:bern-ch',46.948,7.447]];
function chKal(P){
 if(CHK.bereit)return true;
 const a=P&&P.byId&&P.byId[CH_STUETZ[0][0]], b=P&&P.byId&&P.byId[CH_STUETZ[1][0]];
 if(!a||!b||a.x==null||b.x==null)return false;
 CHK.px=(a.x-b.x)/(CH_STUETZ[0][2]-CH_STUETZ[1][2]);
 CHK.py=(b.y-a.y)/(CH_STUETZ[0][1]-CH_STUETZ[1][1]);
 CHK.x0=a.x-CHK.px*CH_STUETZ[0][2];
 CHK.y0=a.y+CHK.py*CH_STUETZ[0][1];
 CHK.bereit=true;return true;}
function chXY(lat,lon){return [CHK.x0+CHK.px*lon, CHK.y0-CHK.py*lat];}
function chLL(x,y){return [(CHK.y0-y)/CHK.py, (x-CHK.x0)/CHK.px];}

/* Welche Karte welche Rechnung braucht. */
function kartenOrt(P,x,y){
 if(!P)return null;
 if(P.id==='world')return eqeLL(x,y);
 if(P.id==='ch'){if(!chKal(P))return null;return chLL(x,y);}
 return null;}
function ortKarte(P,lat,lon){
 if(!P)return null;
 if(P.id==='world')return eqeXY(lat,lon);
 if(P.id==='ch'){if(!chKal(P))return null;return chXY(lat,lon);}
 return null;}
/* Die Genauigkeit der jeweiligen Karte, in Grad. Sie begrenzt, wie fein
   eine Aufgabe fragen darf. */
function kartenGenau(P){
 if(!P)return 1;
 if(P.id==='world')return EQE.restGrad;
 if(P.id==='ch')return CHK.restMin/60;
 return 1;}

/* ---------- Das Netz zeichnen ----------
   Ein Meridian ist auf einer flaechentreuen Karte eine Kurve, kein
   Strich. Gezeichnet wird er darum aus Stuetzpunkten alle zwei Grad. */
const GITTER_SCHRITT=2;
function gitterPfad(P,fest,von,bis,istBreite){
 const pts=[];
 for(let v=von;v<=bis+1e-9;v+=GITTER_SCHRITT){
  const p=istBreite?ortKarte(P,fest,v):ortKarte(P,v,fest);
  if(!p)continue;
  pts.push((pts.length?'L':'M')+p[0].toFixed(2)+','+p[1].toFixed(2));}
 return pts.length>1?pts.join(' '):'';}

/* Die Linien einer Karte, als fertige Pfade mit Beschriftung.
   «wichtig» kennzeichnet die Linien, die auf dem Arbeitsblatt eine
   eigene Farbe tragen: Aequator, Nullmeridian, Wendekreise, Polarkreise. */
const WICHTIG={0:'aequator',23.4:'wendekreis-n','-23.4':'wendekreis-s',
 66.6:'polarkreis-n','-66.6':'polarkreis-s'};
function gitterLinien(P,o){
 o=o||{};
 const dB=o.breite||15, dL=o.laenge||15;
 const bMax=o.bisBreite||80, lMax=180;
 const aus={breiten:[],laengen:[]};
 for(let b=-Math.floor(bMax/dB)*dB;b<=bMax+1e-9;b+=dB){
  const d=gitterPfad(P,b,-lMax,lMax,true);
  if(d)aus.breiten.push({wert:b,d,wichtig:b===0});}
 if(o.sonder!==false)for(const w of [23.4,-23.4,66.6,-66.6]){
  const d=gitterPfad(P,w,-lMax,lMax,true);
  if(d)aus.breiten.push({wert:w,d,wichtig:true,sonder:WICHTIG[String(w)]});}
 for(let l=-180;l<=180-1e-9;l+=dL){
  const d=gitterPfad(P,l,-bMax,bMax,false);
  if(d)aus.laengen.push({wert:l,d,wichtig:l===0});}
 return aus;}

/* ---------- Koordinaten lesen und schreiben ---------- */
function gradText(v,posZ,negZ,minuten){
 const z=v<0?negZ:posZ, a=Math.abs(v);
 if(!minuten)return Math.round(a)+'°\u00a0'+z;
 const g=Math.floor(a+1e-9), m=Math.round((a-g)*60);
 return (m===60?(g+1):g)+'°\u00a0'+(m===60?0:m)+'′\u00a0'+z;}
function breiteText(v,minuten){return gradText(v,'N','S',minuten);}
function laengeText(v,minuten){return gradText(v,'E','W',minuten);}
function ortText(lat,lon,minuten){
 return breiteText(lat,minuten)+' / '+laengeText(lon,minuten);}

/* Was ein Kind tippt, auf Breite oder Laenge zurueckfuehren. Erlaubt
   sind «47 N», «47°N», «47° 23′ N», «47.5N» und die Kleinschreibung;
   der Buchstabe darf vorne oder hinten stehen. Ohne Buchstaben gilt die
   Angabe als unvollstaendig - gerade das fehlt auf Johannes' Blatt. */
function gradLesen(txt,achse){
 const s=String(txt||'').trim().toUpperCase().replace(/\s+/g,' ');
 if(!s)return null;
 const zeichen=achse==='b'?/[NS]/:/[EWO]/;
 const z=(s.match(zeichen)||[])[0];
 if(!z)return {fehler:'richtung'};
 const zahlen=s.replace(/[^\d.,′'″"°\- ]/g,' ').match(/\d+(?:[.,]\d+)?/g);
 if(!zahlen||!zahlen.length)return {fehler:'zahl'};
 let v=parseFloat(zahlen[0].replace(',','.'));
 if(zahlen.length>1&&/[′'°\s]/.test(s))v+=parseFloat(zahlen[1].replace(',','.'))/60;
 if(zahlen.length>2)v+=parseFloat(zahlen[2].replace(',','.'))/3600;
 if(!isFinite(v))return {fehler:'zahl'};
 const neg=(z==='S'||z==='W');
 const max=achse==='b'?90:180;
 if(v>max)return {fehler:'bereich',max};
 return {wert:neg?-v:v,richtung:z==='O'?'E':z};}
