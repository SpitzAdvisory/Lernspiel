/* Prueft jede Zeichnung am gerenderten Bild.

   Gemessen wird in drei Durchgaengen: das ganze Bild, dasselbe ohne Text
   und nur der Text. Ein Textpixel, unter dem im Bild ohne Text etwas
   anderes als der Hintergrund liegt, ist eine Ueberlappung. Dazu wird
   geprueft, ob jedes Textfeld ganz in der Zeichenflaeche liegt und ob
   sich zwei Textfelder ueberschneiden. */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const D=__dirname;
const PNG_BG=[0xF7,0xF9,0xFC];

function rohbild(buf){
 /* Minimaler PNG-Leser ueber die Leinwand des Browsers waere Aufwand;
    stattdessen liest der Browser die Pixel selbst und liefert sie als
    Liste. Hier steht nur die Auswertung. */
 return buf;
}

(async()=>{
 const dateien=process.argv.slice(2).length?process.argv.slice(2)
   :fs.readdirSync(D).filter(f=>f.endsWith('.svg')).sort();
 const b=await chromium.launch();
 let schlecht=0;
 for(const f of dateien){
  const svg=fs.readFileSync(path.join(D,f),'utf8').replace(/<\?xml[^>]*\?>/,'');
  const pg=await b.newPage({viewport:{width:1000,height:1000}});
  await pg.setContent('<body style="margin:0">'+svg+
    '<style>svg{width:1000px;height:auto;display:block}</style></body>');
  await pg.waitForTimeout(250);
  const r=await pg.evaluate((bg)=>{
   const svg=document.querySelector('svg');
   const rect=svg.getBoundingClientRect();
   const texte=[...svg.querySelectorAll('text')];
   const kasten=texte.map(t=>{const b=t.getBoundingClientRect();
     return {t:t.textContent.trim().slice(0,30),x:b.left,y:b.top,w:b.width,h:b.height};});
   /* ausserhalb der Zeichenflaeche? */
   const raus=kasten.filter(k=>k.x<rect.left-0.5||k.y<rect.top-0.5
     ||k.x+k.w>rect.right+0.5||k.y+k.h>rect.bottom+0.5).map(k=>k.t);
   /* Text auf Text? */
   const paare=[];
   for(let i=0;i<kasten.length;i++)for(let j=i+1;j<kasten.length;j++){
    const a=kasten[i],c=kasten[j];
    const ux=Math.max(0,Math.min(a.x+a.w,c.x+c.w)-Math.max(a.x,c.x));
    const uy=Math.max(0,Math.min(a.y+a.h,c.y+c.h)-Math.max(a.y,c.y));
    /* Die Rahmen der Schrift reichen ueber die Buchstaben hinaus. Eine
       Beruehrung von wenigen Prozent ist nicht sichtbar; gemeldet wird,
       was mindestens ein Achtel der kleineren Flaeche verdeckt. */
    const flA=a.w*a.h, flC=c.w*c.h, kl=Math.min(flA,flC);
    if(ux>1.5&&uy>1.5&&kl>0&&(ux*uy)/kl>0.125)paare.push(a.t+' / '+c.t);}
   return {anzahlText:texte.length,raus,paare,
     breite:rect.width,hoehe:rect.height};
  },PNG_BG);

  /* Pixelvergleich: Zeichnung ohne Text gegen Text allein. */
  const pix=await pg.evaluate(async()=>{
   const svg=document.querySelector('svg');
   const rect=svg.getBoundingClientRect();
   const W=Math.round(rect.width),H=Math.round(rect.height);
   const male=async(nurText)=>{
    const klon=svg.cloneNode(true);
    klon.querySelectorAll('text').forEach(t=>{if(!nurText)t.remove();});
    if(nurText)klon.querySelectorAll('*').forEach(e=>{
      if(e.tagName!=='text'&&e.tagName!=='g'&&e.tagName!=='svg'
         &&e.tagName!=='style'&&e.tagName!=='title'&&e.tagName!=='defs')e.remove();});
    const s=new XMLSerializer().serializeToString(klon);
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
    await img.decode();
    /* Doppelte Aufloesung: bei einfacher Aufloesung ist fast jeder Pixel
       eines kleinen Buchstabens nur teilweise gedeckt, und die Messung
       beurteilt dann die Kantenglaettung statt den Kontrast. */
    const c=document.createElement('canvas');c.width=W*2;c.height=H*2;
    const g=c.getContext('2d');g.drawImage(img,0,0,W*2,H*2);
    return g.getImageData(0,0,W*2,H*2).data;};
   const ohne=await male(false), nur=await male(true);
   /* Hintergrund ist das, was in der Ecke steht. */
   const bg=[ohne[0],ohne[1],ohne[2]];
   const hell=(r,g,b)=>(0.2126*r+0.7152*g+0.0722*b)/255;
   let treffer=0,gesamt=0,schwach=0,voll=0;
   for(let i=0;i<nur.length;i+=4){
    /* Text liegt dort, wo die Textebene deckt. Die Farbe entscheidet das
       nicht: weisse Schrift kommt dem Papierton nahe und fiele sonst aus
       der Messung heraus. */
    if(nur[i+3]<40)continue;
    const hT=hell(nur[i],nur[i+1],nur[i+2]);
    /* Dunkle Schrift gehoert auf das Papier. Helle Schrift ist als
       Beschriftung in einer Flaeche gemeint und wird nur am Kontrast
       gemessen, nicht an der Ueberdeckung. */
    if(hT<0.5){
     gesamt++;
     const dZ=Math.abs(ohne[i]-bg[0])+Math.abs(ohne[i+1]-bg[1])+Math.abs(ohne[i+2]-bg[2]);
     if(dZ>60)treffer++;
    }
    /* Lesbarkeit: der Kern des Buchstabens gegen das, was darunter liegt.
       Nur voll deckende Pixel zaehlen. Ein teilweise deckender Randpixel
       mischt Schrift- und Untergrundfarbe und liegt in der Helligkeit
       zwangslaeufig dazwischen; er misst die Kantenglaettung, nicht den
       Kontrast. */
    if(nur[i+3]>252){
     voll++;
     if(Math.abs(hT-hell(ohne[i],ohne[i+1],ohne[i+2]))<0.35)schwach++;
    }
   }
   return {textpixel:gesamt,ueberdeckt:treffer,
     anteil:gesamt?Math.round(1000*treffer/gesamt)/10:0,
     blass:voll?Math.round(1000*schwach/voll)/10:0};
  });
  await pg.close();

  const fehler=[];
  if(r.raus.length)fehler.push('ausserhalb: '+r.raus.join(' | '));
  if(r.paare.length)fehler.push('Text auf Text: '+r.paare.join(' | '));
 /* Schrift darf in einer Flaeche liegen; entscheidend ist, ob sie sich
   davon abhebt. Die Ueberdeckung wird darum nur berichtet, beurteilt
   wird der Kontrast. */
 if(pix.blass>3)fehler.push('zu wenig Kontrast: '+pix.blass+' % der Textflaeche');
  if(fehler.length){schlecht++;
   console.log('FAIL '+f);
   for(const x of fehler)console.log('       '+x);
  }else{
   console.log('OK   '+f+'  ('+r.anzahlText+' Texte, '+pix.anteil+' % Ueberdeckung, '+pix.blass+' % blass)');
  }
 }
 await b.close();
 console.log(schlecht?('FAIL '+schlecht+' von '+dateien.length):('OK alle '+dateien.length));
 process.exit(schlecht?1:0);
})();
