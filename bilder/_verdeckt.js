/* Sucht Schrift, die von einer spaeter gezeichneten Flaeche ueberdeckt
   wird. Verglichen werden zwei Fassungen: die Zeichnung wie sie ist und
   eine, in der alle Texte zuoberst liegen. Was sich unterscheidet, war
   verdeckt. */
const fs=require('fs'), path=require('path'), {chromium}=require('playwright');
const D=__dirname;
const dateien=process.argv.slice(2).length?process.argv.slice(2)
  :fs.readdirSync(D).filter(f=>f.endsWith('.svg')).sort();
(async()=>{
 const br=await chromium.launch();
 const pg=await br.newPage({viewport:{width:1100,height:800}});
 let schlecht=0;
 for(const f of dateien){
  const roh=fs.readFileSync(path.join(D,f),'utf8');
  await pg.setContent(`<html><body style="margin:0;background:#fff">${roh}</body><style>svg{width:1000px;height:auto}</style></html>`,{waitUntil:'load'});
  const groesse=await pg.evaluate(()=>{const s=document.querySelector('svg').getBoundingClientRect();
    return {w:Math.ceil(s.width),h:Math.ceil(s.height)};});
  const a=await pg.screenshot({clip:{x:0,y:0,...{width:groesse.w,height:groesse.h}}});
  const namen=await pg.evaluate(()=>{
   const svg=document.querySelector('svg');
   const t=[...svg.querySelectorAll('text')];
   const m=svg.getScreenCTM().inverse(); const r0=svg.getBoundingClientRect();
   const liste=t.map(el=>{const r=el.getBoundingClientRect();
     return {t:el.textContent.trim().slice(0,40), x:r.left-r0.left, y:r.top-r0.top, w:r.width, h:r.height};});
   /* Die Kopie behaelt die Lage: die Transformation der Gruppenkette
      wird auf einen Mantel uebertragen. */
   const basis=svg.getScreenCTM().inverse();
   for(const el of t){
    const m=basis.multiply(el.getScreenCTM());
    const g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.setAttribute('transform',`matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
    g.appendChild(el.cloneNode(true));
    svg.appendChild(g);
    el.style.visibility='hidden';   /* sonst wird zweimal gezeichnet */
   }
   return liste;
  });
  const b=await pg.screenshot({clip:{x:0,y:0,width:groesse.w,height:groesse.h}});
  if(Buffer.compare(a,b)===0){ console.log('OK   '+f); continue; }
  /* Unterschied vorhanden: ermitteln, welche Texte betroffen sind */
  const sharp=null;
  const diff=await pg.evaluate(async ([ab,bb,g,liste])=>{
   const lade=d=>new Promise(r=>{const i=new Image(); i.onload=()=>r(i); i.src='data:image/png;base64,'+d;});
   const [ia,ib]=await Promise.all([lade(ab),lade(bb)]);
   const c1=document.createElement('canvas'), c2=document.createElement('canvas');
   c1.width=c2.width=g.w; c1.height=c2.height=g.h;
   const x1=c1.getContext('2d'), x2=c2.getContext('2d');
   x1.drawImage(ia,0,0); x2.drawImage(ib,0,0);
   const A=x1.getImageData(0,0,g.w,g.h).data, B=x2.getImageData(0,0,g.w,g.h).data;
   const treffer=[];
   for(const t of liste){
    let n=0, ges=0;
    for(let y=Math.max(0,Math.floor(t.y)); y<Math.min(g.h,Math.ceil(t.y+t.h)); y++)
     for(let x=Math.max(0,Math.floor(t.x)); x<Math.min(g.w,Math.ceil(t.x+t.w)); x++){
      const i=(y*g.w+x)*4; ges++;
      if(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2])>40) n++;
     }
    if(ges && n/ges>0.14) treffer.push(t.t);
   }
   return treffer;
  },[a.toString('base64'),b.toString('base64'),groesse,namen]);
  if(diff.length){ schlecht++; console.log('FAIL '+f); console.log('       verdeckt: '+diff.join(' | ')); }
  else console.log('OK   '+f);
 }
 await br.close();
 console.log(schlecht?('FAIL '+schlecht+' von '+dateien.length):('OK alle '+dateien.length));
 process.exit(schlecht?1:0);
})();
