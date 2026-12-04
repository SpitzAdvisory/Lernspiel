/* SPITZ Lernen - ausgebauter Editor, gesichert am 04.12.2026
 *
 * Diese Datei haelt den Code, der mit V150 aus index.html entfernt wurde.
 * Urs am 4.12.2026: der Editor wird nicht verwendet und soll weg, aber
 * alles gesichert, damit sich die Aenderung einfach rueckgaengig machen
 * laesst.
 *
 * Rueckweg, zwei Moeglichkeiten:
 *   git revert 5f4a993
 *   git checkout 698fcec -- index.html
 * 698fcec ist der letzte Stand mit Editor, 5f4a993 die Entfernung.
 * Ein Tag dazu gibt es nicht: der Vermittler dieser Umgebung laesst
 * weder einen Tag-Push noch einen Schreibzugriff ueber die GitHub-API
 * durch, und der Linux-Teil des PCs haelt keine Schreibrechte.
 * Von Hand: die drei Bloecke unten an ihre alten Stellen in index.html
 * setzen und in adminGames die vier Knoepfe wieder anhaengen (siehe
 * unten). Die Texte in T sind nie entfernt worden; sie stehen noch da.
 */

/* ===== Block 1: Bildeditor, stand in index.html auf Zeile 2750 bis 2785,
   unmittelbar nach canvasBlob() und vor dem Abschnitt map toolbox. ===== */

function figEditor(o){
 const dlg=$('#dlg');const st=JSON.parse(JSON.stringify(o.fig||{photo:0,box:[0,0,1,1],covers:[]}));st.covers=st.covers||[];st.spot=st.spot||null;
 let mode=(o.spot&&!st.spot)?'spot':'crop',imgEl=null,start=null,temp=null;
 const stage=h('div',{class:'stage'});const help=h('p',{class:'small muted'});const bar=h('div',{class:'row',style:'gap:6px'});
 const pct=v=>(v*100)+'%';
 const rect=(b,cls)=>h('div',{class:cls,style:`left:${pct(b[0])};top:${pct(b[1])};width:${pct(b[2]-b[0])};height:${pct(b[3]-b[1])}`});
 const rel=e=>{const r=imgEl.getBoundingClientRect();return{x:clamp01((e.clientX-r.left)/r.width),y:clamp01((e.clientY-r.top)/r.height)};};
 const overlay=()=>{stage.querySelectorAll('.ov').forEach(n=>n.remove());if(!imgEl)return;
  const L=h('div',{class:'ov',style:'position:absolute;inset:0;pointer-events:none'});L.append(rect(st.box,'crop'));
  st.covers.forEach(c=>L.append(rect(c,'cover')));if(st.spot)L.append(h('div',{class:'spotdot',style:`left:${pct(st.spot.x)};top:${pct(st.spot.y)}`}));
  if(temp)L.append(rect(temp,(mode==='cover'?'cover':'crop')+' temp'));stage.append(L);};
 const drawBar=()=>{const modes=['crop','cover'].concat(o.spot?['spot']:[]);
  bar.replaceChildren(...modes.map(m=>h('button',{class:'btn small'+(mode===m?'':' ghost'),'aria-pressed':String(mode===m),onclick:()=>{mode=m;drawBar();}},
   t({crop:'modeCrop',cover:'modeCover',spot:'modeSpot'}[m]))),
   h('button',{class:'btn ghost small',onclick:()=>{st.box=[0,0,1,1];overlay();}},t('wholePhoto')),
   h('button',{class:'btn ghost small',onclick:()=>{st.covers=[];overlay();}},t('clearCovers')),
   o.sources.length>1?h('button',{class:'btn ghost small',onclick:()=>{st.photo=(st.photo+1)%o.sources.length;st.box=[0,0,1,1];st.covers=[];st.spot=null;load();}},t('nextPhoto')):null);
  help.textContent=t('help_'+mode);};
 stage.addEventListener('pointerdown',e=>{if(!imgEl)return;e.preventDefault();const p=rel(e);if(mode==='spot'){st.spot=p;overlay();return;}
  start=p;try{stage.setPointerCapture(e.pointerId);}catch(x){}});
 stage.addEventListener('pointermove',e=>{if(!start)return;const p=rel(e);temp=[Math.min(start.x,p.x),Math.min(start.y,p.y),Math.max(start.x,p.x),Math.max(start.y,p.y)];overlay();});
 const end=e=>{if(!start)return;const p=rel(e);const b=[Math.min(start.x,p.x),Math.min(start.y,p.y),Math.max(start.x,p.x),Math.max(start.y,p.y)];start=null;temp=null;
  const tiny=b[2]-b[0]<0.015&&b[3]-b[1]<0.015;
  if(mode==='cover'){if(tiny){const i=st.covers.findIndex(c=>p.x>=c[0]&&p.x<=c[2]&&p.y>=c[1]&&p.y<=c[3]);if(i>=0)st.covers.splice(i,1);}else st.covers.push(b);}
  else if(mode==='crop'&&!tiny)st.box=b;overlay();};
 stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',()=>{start=null;temp=null;overlay();});
 const load=async()=>{imgEl=null;stage.replaceChildren(h('p',{class:'muted',style:'line-height:1.5;padding:20px'},'…'));
  try{const src=await o.sources[st.photo]();imgEl=h('img',{src:src.src,alt:'',draggable:'false'});stage.replaceChildren(imgEl);overlay();}
  catch(e){stage.replaceChildren(h('p',{style:'line-height:1.5;padding:20px'},t('imgErr')));}};
 dlg.classList.add('wide');dlg.addEventListener('close',()=>dlg.classList.remove('wide'),{once:true});
 dlg.replaceChildren(h('div',{class:'stack'},h('h2',{},t('imgEdit')),bar,help,h('div',{},stage),h('div',{class:'row'},
  h('button',{class:'btn',onclick:async()=>{if(o.spot&&!spotInBox(st))return toast(t('help_spot'),true);dlg.close();await o.onApply(st);}},t('apply')),
  o.onRemove?h('button',{class:'btn danger',onclick:async()=>{dlg.close();await o.onRemove();}},t('removeImg')):null,
  h('button',{class:'btn ghost',onclick:()=>dlg.close()},t('cancel')))));
 drawBar();dlg.showModal();load();
}

/* ===== Block 2: Fragenliste mit JSON-Bearbeitung und die Helfer fuer
   Fotos und PDF, standen auf Zeile 19056 bis 19152, nach validItem() und
   vor dem Abschnitt «Sieben oder Eins». ===== */

function itemRow(it0,opts){
 const it=loc(it0);const ml=trMissing(it0);
 return h('div',{class:'item',style:'align-items:flex-start'},opts.check||null,opts.thumb||null,
  h('div',{class:'grow'},h('div',{class:'row',style:'gap:6px;margin-bottom:4px'},h('span',{class:'tag'},(it.joke?'😄 '+t('t_joke'):t('t_'+it.type))+(it.type==='map'?' · '+it.map.pack+' · '+it.map.task:'')),h('span',{class:'tag'},t('diff')+' '+it.difficulty),h('span',{class:'tag',style:ml.length?'color:var(--red)':'',title:t('langs')},LANGS.map(l=>ml.includes(l)?'–':l.toUpperCase()).join(' '))),
   h('div',{},it.prompt),h('div',{class:'small',style:'color:var(--green)'},'✓ '+answerText(it)),
   (it.type==='single'||it.type==='multi')?h('div',{class:'small muted'},it.options.join(' · ')):null,
   (it.type==='map'&&it.map.labels&&PACKS[it.map.pack])?h('div',{class:'small muted'},t('numbered')+': '+it.map.labels.map(id=>fname(PACKS[it.map.pack].byId[id])).join(' · ')):null),
  h('div',{class:'stack',style:'min-width:110px'},h('button',{class:'btn ghost small',onclick:opts.onEdit},t('edit')),
   it.type==='map'&&PACKS[it.map.pack]?h('button',{class:'btn ghost small',onclick:()=>mapPicker(PACKS[it.map.pack],it,opts.onMapChange||(async()=>{}))},'🗺 '+t('mapBtn')):null,
   it.type!=='map'&&opts.onImage?h('button',{class:'btn ghost small',onclick:opts.onImage},opts.imageLabel||t('imgEdit')):null,opts.onDelete?h('button',{class:'btn danger small',onclick:opts.onDelete},t('del')):null));
}
function jsonEdit(it,onSave){
 const dlg=$('#dlg');const ta=h('textarea',{style:'min-height:320px;font-family:ui-monospace,Consolas,monospace;font-size:.85rem'});ta.value=JSON.stringify(it,null,2);
 dlg.replaceChildren(h('div',{class:'stack'},h('h2',{},t('editJson')),ta,h('div',{class:'row'},
  h('button',{class:'btn',onclick:async()=>{let n;try{n=JSON.parse(ta.value);}catch(e){return toast(t('jsonInvalid'),true);}if(!validItem(n))return toast(t('jsonInvalid'),true);
   n.id=it.id;await onSave(n);dlg.close();}},t('save')),h('button',{class:'btn ghost',onclick:()=>dlg.close()},t('cancel')))));
 dlg.showModal();
}
async function viewItems(g){
 for(const pk of new Set(g.items.filter(i=>i.type==='map'&&i.map).map(i=>i.map.pack)))await loadPack(pk).catch(()=>{});
 const draw=()=>{zeigeSeite(topbar(t('questionsOf',{t:g.title}),{back:()=>viewAdmin('games'),rerender:draw}),h('main',{class:'page wide'},
  g.items.length?h('div',{class:'list'},g.items.map((it,k)=>itemRow(it,{
   thumb:it.image&&it.image.path?lazyImg(it.image.path,{class:'thumb'}):null,
   onImage:it.image&&it.image.path?()=>figEditor({sources:[()=>imgURL(it.image.path).then(loadImgEl)],spot:it.type==='spot',
     fig:{photo:0,box:[0,0,1,1],covers:[],spot:it.spot?{x:it.spot.x,y:it.spot.y}:null},
     onApply:async f=>{try{const src=await imgURL(it.image.path).then(loadImgEl);const c=bakeFigure(src,f,1200);const old=it.image.path;
       const path='games/'+g.id+'/img/'+uid()+'.jpg';await S.store.writeBlob(path,await canvasBlob(c));it.image={path,w:c.width,h:c.height};
       if(it.type==='spot')it.spot=spotInBox(f);await saveGame(g);try{await S.store.remove(old);}catch(e){}draw();}catch(e){toast(t('err',{e:e.message}),true);}},
     onRemove:async()=>{if(it.type==='spot'){if(!confirm(t('confirmDelSpot')))return;g.items.splice(k,1);}else{delete it.image;delete it.spot;}await saveGame(g);draw();}}):null,
   onMapChange:async()=>{await saveGame(g);draw();},
   onEdit:()=>jsonEdit(it,async n=>{g.items[k]=n;await saveGame(g);draw();}),
   onDelete:async()=>{g.items.splice(k,1);await saveGame(g);draw();}}))):h('p',{class:'muted'},t('noQuestions'))));};
 draw();
}
/* generation */
const HEIC_LIBS=[
 {url:'https://cdn.jsdelivr.net/npm/heic-to@1.5.2/dist/iife/heic-to.js',ready:()=>typeof window.HeicTo==='function',
  run:f=>window.HeicTo({blob:f,type:'image/jpeg',quality:0.9})},
 {url:'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',ready:()=>typeof window.heic2any==='function',
  run:async f=>{const o=await window.heic2any({blob:f,toType:'image/jpeg',quality:0.9});return Array.isArray(o)?o[0]:o;}}];
function loadScript(url){return new Promise((res,rej)=>{const sc=document.createElement('script');sc.src=url;sc.onload=()=>res();
 sc.onerror=()=>rej(new Error('HEIC converter could not be loaded (internet connection?)'));document.head.append(sc);});}
async function heicToJpeg(file){const errs=[];
 for(const lib of HEIC_LIBS){try{if(!lib.ready())await loadScript(lib.url);const b=await lib.run(file);if(b&&b.size)return b;errs.push('empty result');}
  catch(e){errs.push((e&&(e.message||e.code))||String(e));}}
 throw new Error(file.name+': HEIC conversion failed ('+errs.join(' / ')+')');}
function blobToB64(b){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=()=>rej(r.error);r.readAsDataURL(b);});}
async function fileToBlock(file){return(await photoFromFile(file)).block;}
async function photoFromFile(file){
 if(file.type==='application/pdf')return{pdf:true,block:{type:'document',source:{type:'base64',media_type:'application/pdf',data:await blobToB64(file)}}};
 let src=file;
 if(/hei[cf]/i.test(file.type)||/\.hei[cf]$/i.test(file.name))src=await heicToJpeg(file);
 const url=URL.createObjectURL(src);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error(file.name+': image could not be read (HEIC?)'));i.src=url;});
  const sc=Math.min(1,1568/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);const dataUrl=c.toDataURL('image/jpeg',0.85);
  return{url:dataUrl,w:c.width,h:c.height,block:{type:'image',source:{type:'base64',media_type:'image/jpeg',data:dataUrl.split(',')[1]}}};}
 finally{URL.revokeObjectURL(url);}
}
const GEN_SYSTEM=`You create quiz questions for a self-contained learning game. The photos or PDFs are only your source of facts: players never see them.
Deliver all questions by calling the save_questions tool once, with every question in "items".
Every question must be answerable without the learning material. Never refer to the material, the worksheet, a page, a figure, a picture, a learning goal ("Lernziel") or to numbers/letters printed in the material.
Each item has: "type" (one of "single","multi","order","input","map"), "prompt", "difficulty" (1 easy, 2 medium, 3 hard), "explanation" (one short sentence explaining the answer).
- single: "options" (3 to 5 strings), "correct" ([index of the one right option]).
- multi: "options" (4 to 6 strings), "correct" ([indices of all right options, at least 2]).
- order: "order" (3 to 6 strings in the correct order); the prompt states the ordering criterion.
- input: "answer" (exact expected answer: one word or a short term, spelled and capitalised exactly as in the material); optional "accept" (other equally correct spellings).
- map: a question on the game's own interactive map, built from the map packs listed in the request. "map": {"pack": pack id, "task", "target": an object id copied exactly from the pack list, plus task fields}. Tasks:
  tap = the player taps the target ("Tippe auf den Kanton Uri").
  choose = the target is highlighted, the player picks its name; "options": 3 to 5 ids from the same layer including the target.
  name = the target is highlighted, the player types its name; give "answer" (the name as written in the material) and optional "accept".
  label = the game draws its own numbers on a set of objects and asks for the name behind one number; "labels": the ids of all objects that belong to the exercise (for example all 7 continents or all oceans that the material numbers or names), target = one of them; write the prompt with the placeholder {nr}, e.g. "Wie heisst der Kontinent mit der Nummer {nr}?".
  number = the game draws its own numbers on "labels" and the player picks the number of the target, e.g. "Welche Nummer hat Australien?".
  The game assigns new random numbers every time, so never use or mention the numbers from the material. The prompt must never contain the answer of choose/name/label tasks. Use only ids from the list.
If the material contains a map (for example a numbered or labelled map), recreate it with map questions (label, number, tap, choose, name) for exactly those places. Never create a question that needs the material's map or pictures.
When map packs are listed, use "map" questions for everything about places: countries, cantons, continents, capitals, cities, rivers, lakes, seas and oceans, mountains, passes, landscapes, monuments and historic sites. Use the other types for facts that do not need a map (e.g. "Welcher Kontinent ist der grösste?").
History map packs (ids starting with "h", e.g. "h07-revolutionen-napoleon") contain one political map per year; their layer ids look like "y1815" or "ym500" (m = BC), object ids like "y1815:austrian-empire". Pick the year layer that matches the time in the material (the nearest available year) and say the year in the prompt, e.g. "Tippe auf das Kaisertum Österreich (1815)". Borders in these maps are simplified and approximate. Their "places" layer holds cities, battles and historic sites.
Country groups (Skandinavien, Nordische Länder, Baltikum, Benelux, Britische Inseln, Iberische Halbinsel) are in the "regions" layer of the world and europe packs.
Jokes: add one extra item per about 10 questions with "joke": true, type "single": a funny, kind, age-appropriate fake question about the topic whose correct option (put it first, the game shuffles) is the joking answer; "explanation" is the punchline. Never make fun of people, countries or groups.
Languages: every item also has \"tr\" with the keys \"de\", \"en\" and \"fr\". Each holds the complete question in that language: \"prompt\", \"explanation\" and, depending on the type, \"options\" (same number and same order as the item's options, so the correct indices stay valid), \"order\" (same order), \"answer\" and \"accept\". The top-level fields hold the version in the language of the material. Translate naturally for children and keep the difficulty. German is written the Swiss way, without \"ß\" (use \"ss\"). For vocabulary questions translate only the instruction: the words being asked about and the expected answers stay in the language that is being tested (example: de \"Was heisst 'Haus' auf Französisch?\", en \"What is 'Haus' in French?\", fr \"Comment dit-on « Haus » en français ?\"; the answer is \"maison\" in all three). Map questions: keep the placeholder {nr}; for name tasks give \"answer\" as the place name in that language. Jokes: translate the joke, or if the pun does not work, write an equally kind joke on the same topic whose joking answer stays the first option.\nHelp steps: for every question that needs thinking (always for mathematics) add \"hints\": 2 to 4 short steps that lead the child towards the solution one at a time, like a good teacher: first what to look at, then the method, never the final result. Give the hints in \"tr\" for each language too.\nRules: use only facts contained in the material and never invent content. Wrong options must be plausible but clearly wrong. For vocabulary, ask in both directions and use input questions for spelling. Write the questions in the language of the material unless the notes say otherwise. Skip anything unreadable.`;
const TR_SCHEMA={type:'object',required:['de','en','fr'],properties:{de:{type:'object',properties:{hints:{type:'array',items:{type:'string'}},prompt:{type:'string'},explanation:{type:'string'},options:{type:'array',items:{type:'string'}},order:{type:'array',items:{type:'string'}},answer:{type:'string'},accept:{type:'array',items:{type:'string'}}}},en:{type:'object',properties:{hints:{type:'array',items:{type:'string'}},prompt:{type:'string'},explanation:{type:'string'},options:{type:'array',items:{type:'string'}},order:{type:'array',items:{type:'string'}},answer:{type:'string'},accept:{type:'array',items:{type:'string'}}}},fr:{type:'object',properties:{hints:{type:'array',items:{type:'string'}},prompt:{type:'string'},explanation:{type:'string'},options:{type:'array',items:{type:'string'}},order:{type:'array',items:{type:'string'}},answer:{type:'string'},accept:{type:'array',items:{type:'string'}}}}}};
const QUIZ_TOOL={name:'save_questions',description:'Save the quiz questions created from the learning material.',
 input_schema:{type:'object',required:['items'],properties:{items:{type:'array',items:{type:'object',required:['type','prompt','difficulty','tr'],properties:{
  tr:TR_SCHEMA,hints:{type:'array',items:{type:'string'}},type:{type:'string',enum:['single','multi','order','input','map']},prompt:{type:'string'},difficulty:{type:'integer',enum:[1,2,3]},explanation:{type:'string'},
  options:{type:'array',items:{type:'string'}},correct:{type:'array',items:{type:'integer'}},order:{type:'array',items:{type:'string'}},
  answer:{type:'string'},accept:{type:'array',items:{type:'string'}},joke:{type:'boolean'},
  map:{type:'object',properties:{pack:{type:'string'},task:{type:'string',enum:['tap','choose','name','label','number']},target:{type:'string'},
   options:{type:'array',items:{type:'string'}},labels:{type:'array',items:{type:'string'}}}}}}}}}};
const DOCREF=/(\bNummer\s*\d|\bNr\.?\s*\d|\bnumber\s*\d|\bauf der Karte\b|\bin der Karte\b|\bon the map\b|\bAbbildung|\bAbb\.|\bfigure\b|\bArbeitsblatt|\bworksheet|\bLernziel|\blearning goal|\bim Bild\b|\bin the picture\b|\bim Text\b|\bin the text\b|\bSeite\s*\d|\bpage\s*\d|\bsur la carte\b|\bfiche\b|objectif d.apprentissage|\bsur l.image\b|\bdans le texte\b|\bnuméro\s*\d)/i;
function docRef(it){if(!it||it.type==='map'||it.joke)return false;const txt=[it.prompt].concat(it.options||[],it.order||[],...Object.values(it.tr||{}).map(x=>[x&&x.prompt].concat((x&&x.options)||[]))).join(' ');return DOCREF.test(txt);}
function attachFig(it,imgIdx){
 if(it.figure&&Array.isArray(it.figure.box)&&it.figure.box.length===4){const gi=imgIdx[(parseInt(it.figure.photo,10)||1)-1];
  if(gi!==undefined){const fig={photo:gi,box:normBox(it.figure.box.map(v=>(+v||0)/1000)),covers:[],spot:null};
   if(it.spot&&isFinite(it.spot.x)&&isFinite(it.spot.y)){fig.spot={x:clamp01(it.spot.x/1000),y:clamp01(it.spot.y/1000)};const m=0.04;
    fig.box=[Math.min(fig.box[0],fig.spot.x-m),Math.min(fig.box[1],fig.spot.y-m),Math.max(fig.box[2],fig.spot.x+m),Math.max(fig.box[3],fig.spot.y+m)].map(clamp01);}
   it._fig=fig;}}
 delete it.figure;delete it.spot;}

/* ===== Block 3: Aufruf des Modells fuer den Generator, Uebersetzen,
   Generator und Durchsicht, standen auf Zeile 19251 bis 19352, nach
   schriftGleich() und vor dem Abschnitt maps toolbox. ===== */

async function callClaude(content,sys,tool){sys=sys||GEN_SYSTEM;tool=tool||QUIZ_TOOL;
 const key=await IDB.get('kv','apiKey');const model=(await IDB.get('kv','model'))||DEFAULT_MODEL;
 const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
  body:JSON.stringify({model,max_tokens:16000,system:sys,tools:[tool],tool_choice:{type:'tool',name:tool.name},messages:[{role:'user',content}]})});
 const data=await r.json().catch(()=>null);
 if(!r.ok)throw new Error((data&&data.error&&data.error.message)||('HTTP '+r.status));
 const tu=(data.content||[]).find(b=>b.type==='tool_use'&&b.input&&Array.isArray(b.input.items));
 if(tu)return tu.input.items;
 // fallback: tolerate a plain-text JSON answer
 const txt=(data.content||[]).filter(b=>b.type==='text').map(b=>b.text).join('\n').replace(/```json|```/g,'');
 const a=txt.indexOf('{'),b=txt.lastIndexOf('}');if(a<0||b<a)throw new Error('no questions in response'+(data.stop_reason==='max_tokens'?' (answer too long)':''));
 const obj=JSON.parse(txt.slice(a,b+1));return Array.isArray(obj.items)?obj.items:[];
}
const TR_SYSTEM=`You translate quiz questions of a children's learning game so that every question exists in German ("de"), English ("en") and French ("fr"). Call the save_translations tool once with one entry per question, using the same "id".
For each language give "prompt", "explanation" (if the question has one) and, depending on the question, "options" (same number and same order, so the correct indices stay valid), "order" (same order), "answer" and "accept". The language the question is already written in is copied unchanged.
Keep meaning and difficulty. German is written the Swiss way, without "ß" (use "ss").
Vocabulary questions: translate only the instruction; the words being asked about and the expected answers stay in the language that is being tested (example: de "Was heisst 'Haus' auf Französisch?", en "What is 'Haus' in French?", fr "Comment dit-on « Haus » en français ?"; the answer is "maison" in all three).
Map questions: keep the placeholder {nr} unchanged; if the question expects a typed place name, give "answer" as the place name in that language.
Jokes ("joke": true): translate the joke, or if the pun does not work in a language, write an equally kind joke on the same topic whose joking answer stays the first option. Never add or remove options.`;
const TR_TOOL={name:'save_translations',description:'Save the translated questions.',input_schema:{type:'object',required:['items'],properties:{items:{type:'array',items:{type:'object',required:['id','tr'],properties:{id:{type:'string'},tr:TR_SCHEMA}}}}}};
function trPayload(it){const o={id:it.id,type:it.type,prompt:it.prompt};for(const k of['explanation','options','order','answer','accept','joke'])if(it[k]!=null)o[k]=it[k];
 if(it.type==='map'&&it.map)o.mapTask=it.map.task;if(it.tr)o.existing=it.tr;return o;}
async function translateGame(g){
 if(!await IDB.get('kv','apiKey'))return toast(t('needKey'),true);
 for(const pk of new Set(g.items.filter(i=>i.type==='map'&&i.map).map(i=>i.map.pack)))await loadPack(pk).catch(()=>{});
 const todo=g.items.filter(i=>trMissing(i).length);if(!todo.length)return toast(t('tr_none'));
 const dlg=$('#dlg');const st=h('p',{'aria-live':'polite'},t('tr_working',{n:0,t:todo.length}));dlg.replaceChildren(h('div',{class:'stack'},h('h2',{},'🌐 '+t('tr_btn')+': '+g.title),st));dlg.showModal();
 let done=0,fail=0;
 try{for(let k=0;k<todo.length;k+=12){const batch=todo.slice(k,k+12);
   const res=await callClaude([{type:'text',text:'Questions (JSON):\n'+JSON.stringify(batch.map(trPayload))}],TR_SYSTEM,TR_TOOL);
   const by={};for(const r of res||[])if(r&&r.id)by[r.id]=r.tr;
   for(const it of batch){const nt=by[it.id];if(!nt){fail++;continue;}const keep=it.tr||{};const cand=Object.assign({},it,{tr:Object.assign({},nt,keep)});normTr(cand);
    if(cand.tr&&LANGS.every(l=>cand.tr[l])){it.tr=cand.tr;done++;}else{if(cand.tr)it.tr=cand.tr;fail++;}}
   st.textContent=t('tr_working',{n:Math.min(k+12,todo.length),t:todo.length});
   await saveGame(g);}}
 catch(e){dlg.close();toast(t('err',{e:e.message}),true);viewAdmin('games');return;}
 dlg.close();toast(t('tr_done',{n:done})+(fail?' · '+t('tr_fail',{n:fail}):''),!!fail);viewAdmin('games');}
async function viewGenerate(g){
 const avail=await listPacks();const used=new Set(((g&&g.items)||[]).filter(i=>i.type==='map'&&i.map).map(i=>i.map.pack).concat((g&&g.mapPacks)||[]));
 const pchk=avail.sort().map(id=>{const c=h('input',{type:'checkbox',value:id});c.checked=used.size?used.has(id):!isHistPack(id);return h('label',{style:'display:inline-flex;gap:6px;align-items:center;margin-right:16px'},c,id);});
 const f={title:g?g.title:'',kind:g?(g.kind||'other'):'vocab',instr:g?(g.instructions||''):'',count:20,files:[]};
 const title=h('input',{type:'text',id:'gt',value:f.title});const kind=h('select',{id:'gk'},['vocab','geo','hist','math','it','science','other'].map(k=>h('option',{value:k},t('k_'+k))));kind.value=f.kind;
 const instr=h('textarea',{id:'gi',placeholder:t('instrPh')});instr.value=f.instr;const cnt=h('input',{type:'number',id:'gc',min:'5',max:'80',value:'20'});
 const thumbs=h('div',{class:'thumbs'});const status=h('p',{class:'muted','aria-live':'polite'});
 const fi=h('input',{type:'file',id:'gf',multiple:true,accept:'image/*,application/pdf',onchange:e=>{f.files=[...e.target.files];
  thumbs.replaceChildren(...f.files.map(x=>x.type==='application/pdf'?h('div',{class:'pdf'},'PDF')
   :(/hei[cf]/i.test(x.type)||/\.hei[cf]$/i.test(x.name))?h('div',{class:'pdf',title:x.name},'HEIC'):h('img',{src:URL.createObjectURL(x),alt:x.name})));}});
 const btn=h('button',{class:'btn big'},t('generate'));
 btn.addEventListener('click',async()=>{
  if(!g&&!title.value.trim())return toast(t('needTitle'),true);if(!f.files.length)return toast(t('needFiles'),true);
  if(!await IDB.get('kv','apiKey'))return toast(t('needKey'),true);
  const packs=pchk.map(l=>l.querySelector('input')).filter(c=>c.checked).map(c=>c.value);let catalog='';
  try{for(const id of packs)catalog+=packCatalog(await loadPack(id))+'\n\n';}catch(e){return toast(e.message,true);}
  btn.disabled=true;const total=Math.max(5,Math.min(80,parseInt(cnt.value,10)||20));const batches=[];for(let k=0;k<f.files.length;k+=4)batches.push(f.files.slice(k,k+4));
  const existing=g?g.items.map(i=>i.prompt).slice(0,80):[];let out=[],dropped=0;const photos=[];
  try{for(let b=0;b<batches.length;b++){
    const blocks=[],imgIdx=[];for(const file of batches[b]){const ph=await photoFromFile(file);blocks.push(ph.block);if(!ph.pdf){imgIdx.push(photos.length);photos.push(ph);}}
    const want=Math.max(3,Math.round(total*batches[b].length/f.files.length));let got=0;
    for(let round=0;got<want&&round<5;round++){
     status.textContent=t('working',{n:out.length,t:total});
     const n=Math.min(12,want-got);const avoid=existing.concat(out.map(i=>i.prompt)).slice(-150);
     const req=blocks.concat([{type:'text',text:`Images in this request: ${imgIdx.length}. Material type: ${kind.value}. Create about ${n} questions. Notes: ${instr.value.trim()||'none'}.`+(catalog?`\n\nAvailable map packs (object ids for map questions):\n${catalog}`:'')+(avoid.length?`\nDo not repeat these existing questions:\n- `+avoid.join('\n- '):'')}]);
     const items=await callClaude(req);for(const pk of new Set(items.filter(x=>x&&x.type==='map'&&x.map&&avail.includes(x.map.pack)).map(x=>x.map.pack)))await loadPack(pk).catch(()=>{});let valid=0;for(const it of items){delete it.figure;delete it.spot;if(docRef(it)){dropped++;continue;}if(validItem(it)){it.id=uid();out.push(it);valid++;}else dropped++;}
     got+=valid;if(!valid)break;}}}
  catch(e){btn.disabled=false;status.textContent='';return toast(t('genErr',{e:e.message}),true);}
  const sources=photos.map(ph=>{let pr=null;return()=>pr||(pr=loadImgEl(ph.url));});
  viewReview(g,{title:title.value.trim(),kind:kind.value,instructions:instr.value.trim(),files:f.files.map(x=>x.name),mapPacks:packs},out,dropped,sources);
 });
 const draw=()=>zeigeSeite(topbar(g?t('addMaterial')+': '+g.title:t('newGame'),{back:()=>viewAdmin('games')}),h('main',{class:'page stack'},
  !g?h('div',{},h('label',{class:'f',for:'gt'},t('gameTitle')),title):null,
  h('div',{},h('label',{class:'f',for:'gk'},t('kind')),kind),h('div',{},h('label',{class:'f',for:'gi'},t('instructions')),instr),
  h('div',{},h('label',{class:'f',for:'gc'},t('count')),cnt),h('div',{},h('label',{class:'f',for:'gf'},t('files')),fi,h('p',{class:'small muted',style:'margin-top:6px'},t('materialNote'))),
  avail.length?h('div',{},h('div',{class:'f'},t('mapsForGame')),h('div',{},pchk)):null,
  thumbs,btn,status));
 draw();
}
function viewReview(g,meta,items,dropped,sources){
 sources=sources||[];const keep=items.map(()=>true);const status=h('p',{class:'muted','aria-live':'polite'});
 const thumbFor=it=>{if(!it._fig)return null;const im=h('img',{class:'thumb',alt:''});const src=sources[it._fig.photo];
  if(src)src().then(img=>{im.src=bakeFigure(img,it._fig,240).toDataURL('image/jpeg',0.8);}).catch(()=>{});return im;};
 const draw=()=>zeigeSeite(topbar(t('review'),{back:()=>viewAdmin('games')}),h('main',{class:'page wide stack'},
  h('p',{},t('genDone',{n:items.length,d:dropped})),
  h('div',{class:'list'},items.map((it,k)=>{const cb=h('input',{type:'checkbox','aria-label':t('keep'),onchange:e=>{keep[k]=e.target.checked;}});cb.checked=keep[k];
   return itemRow(it,{check:cb,thumb:thumbFor(it),onMapChange:async()=>draw(),onEdit:()=>jsonEdit(it,async n=>{items[k]=n;draw();}),
    onImage:(sources.length&&it._fig)?()=>figEditor({sources,spot:it.type==='spot',fig:it._fig,onApply:f=>{it._fig=f;draw();},onRemove:it._fig?()=>{delete it._fig;draw();}:null}):null,
    imageLabel:it._fig?t('imgEdit'):t('imgAdd')});})),
  h('button',{class:'btn big',onclick:async e=>{const btn=e.currentTarget;btn.disabled=true;
   const chosen=items.filter((_,k)=>keep[k]);const game=g||{id:uid(),title:meta.title,kind:meta.kind,instructions:meta.instructions,createdAt:new Date().toISOString(),sources:[],items:[]};
   const seen=new Set(game.items.map(i=>i.type+'|'+i.prompt.trim().toLowerCase()));let dup=0,skipped=0;const add=[];
   for(const it of chosen){if(it.type==='spot'&&!spotInBox(it._fig)){skipped++;continue;}
    const key=it.type+'|'+it.prompt.trim().toLowerCase();if(seen.has(key)){dup++;continue;}seen.add(key);add.push(it);}
   try{const figs=add.filter(it=>it._fig);let n=0;
    for(const it of figs){status.textContent=t('savingImgs',{i:++n,n:figs.length});const img=await sources[it._fig.photo]();const c=bakeFigure(img,it._fig,1200);
     const path='games/'+game.id+'/img/'+uid()+'.jpg';await S.store.writeBlob(path,await canvasBlob(c));it.image={path,w:c.width,h:c.height};
     if(it.type==='spot')it.spot=spotInBox(it._fig);delete it._fig;}
    for(const it of add){delete it._fig;game.items.push(it);}
    game.sources=(game.sources||[]).concat([{date:new Date().toISOString(),files:meta.files,added:add.length}]);
    if(meta.instructions)game.instructions=meta.instructions;if(meta.mapPacks&&meta.mapPacks.length)game.mapPacks=[...new Set((game.mapPacks||[]).concat(meta.mapPacks))];await saveGame(game);}
   catch(err){btn.disabled=false;status.textContent='';return toast(t('err',{e:err.message}),true);}
   toast(t('saved')+(dup?' – '+t('dupSkipped',{n:dup}):'')+(skipped?' – '+t('spotSkipped',{n:skipped}):''));viewAdmin('games');}},t('saveToGame')),status));
 draw();
}

/* ===== Die vier Knoepfe aus adminGames() =====

 In der ersten Zeile von body.append, vor dem Knopf newMathGame:
   h('button',{class:'btn',onclick:()=>viewGenerate(null)},'+ '+t('newGame')),

 In der Liste je Spiel, vor dem Knopf exportGame:
   h('button',{class:'btn small',onclick:()=>viewGenerate(g)},'+ '+t('addMaterial')),
   h('button',{class:'btn ghost small',onclick:()=>viewItems(g)},t('viewQuestions')),
   h('button',{class:'btn ghost small',onclick:()=>translateGame(g)},'\u{1F310} '+t('tr_btn')),
*/

/* ===== Block 4: Helfer, die nur der Editor gebraucht hat. Sie standen
   auf Zeile 2740 bis 2749, zwischen imgURL() und lazyImg(). clamp01()
   ist dort geblieben, weil das Spielen es braucht. ===== */

function loadImgEl(url){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error(t('imgErr')));i.src=url;});}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function normBox(b){let[x0,y0,x1,y1]=b.map(v=>clamp01(+v||0));if(x1<x0)[x0,x1]=[x1,x0];if(y1<y0)[y0,y1]=[y1,y0];if(x1-x0<0.03||y1-y0<0.03)return[0,0,1,1];return[x0,y0,x1,y1];}
function bakeFigure(img,fig,maxSide){const W=img.naturalWidth,H=img.naturalHeight;const[x0,y0,x1,y1]=fig.box;const sx=x0*W,sy=y0*H,sw=Math.max(1,(x1-x0)*W),sh=Math.max(1,(y1-y0)*H);
 const sc=Math.min(1,maxSide/Math.max(sw,sh));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(sw*sc));c.height=Math.max(1,Math.round(sh*sc));
 const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,sx,sy,sw,sh,0,0,c.width,c.height);x.fillStyle='#D9DDE3';x.strokeStyle='#9AA3AF';x.lineWidth=1;
 for(const cv of fig.covers||[]){const rx=(cv[0]*W-sx)*sc,ry=(cv[1]*H-sy)*sc,rw=(cv[2]-cv[0])*W*sc,rh=(cv[3]-cv[1])*H*sc;x.fillRect(rx,ry,rw,rh);x.strokeRect(rx,ry,rw,rh);}
 return c;}
function spotInBox(fig){if(!fig||!fig.spot)return null;const[x0,y0,x1,y1]=fig.box;const x=(fig.spot.x-x0)/(x1-x0),y=(fig.spot.y-y0)/(y1-y0);return(x<0||x>1||y<0||y>1)?null:{x,y,r:0.07};}
function canvasBlob(c){return new Promise(r=>c.toBlob(r,'image/jpeg',0.85));}
