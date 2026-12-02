/* Sammelprobe: liegen mehrere Zeichnungen auf derselben Seite, teilen sie
   sich den Stilraum und den Namensraum der Bezeichner. Gleiche Klassen-
   oder id-Namen in zwei Dateien ueberschreiben sich dann gegenseitig.

   Verglichen wird nicht das Bild, sondern der errechnete Stil jedes
   Elements: einmal mit der Zeichnung allein auf der Seite, einmal mit
   allen Zeichnungen zusammen. Eine Abweichung heisst, dass die Datei
   nicht fuer sich steht. */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const D=__dirname;
const FELDER=['fill','stroke','stroke-width','font-size','font-weight',
              'font-family','text-anchor','opacity','letter-spacing'];

async function stile(b,html,n){
 const pg=await b.newPage({viewport:{width:800,height:600}});
 await pg.setContent('<body style="margin:0">'+html+
   '<style>svg{width:700px;height:auto;display:block}</style></body>');
 await pg.waitForTimeout(200);
 const r=await pg.evaluate(({n,FELDER})=>{
  const svg=document.querySelectorAll('svg')[n];
  return [...svg.querySelectorAll('*')].map(e=>{
   const c=getComputedStyle(e);
   return e.tagName+'|'+FELDER.map(f=>c.getPropertyValue(f)).join('|');
  });
 },{n,FELDER});
 await pg.close();
 return r;
}

(async()=>{
 const dateien=fs.readdirSync(D).filter(f=>f.endsWith('.svg')).sort();
 const svgs=dateien.map(f=>fs.readFileSync(path.join(D,f),'utf8').replace(/<\?xml[^>]*\?>/,''));
 const zusammen=svgs.join('\n');
 const b=await chromium.launch();
 let schlecht=0;
 for(let i=0;i<dateien.length;i++){
  const a=await stile(b,svgs[i],0);
  const z=await stile(b,zusammen,i);
  const ab=[];
  for(let k=0;k<Math.max(a.length,z.length);k++)
   if(a[k]!==z[k])ab.push(k+': '+a[k]+'  ->  '+z[k]);
  if(!ab.length)console.log('OK  ',dateien[i]);
  else{console.log('FAIL',dateien[i]);ab.slice(0,3).forEach(x=>console.log('      '+x));
       if(ab.length>3)console.log('      ... '+ab.length+' Abweichungen');schlecht++;}
 }
 await b.close();
 console.log(schlecht?('FAIL '+schlecht+' von '+dateien.length):('OK alle '+dateien.length));
 process.exit(schlecht?1:0);
})();
