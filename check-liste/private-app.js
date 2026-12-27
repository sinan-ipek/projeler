(function(){
'use strict';
const $=id=>document.getElementById(id), pack=window.CHECKLIST_PACK;
if(!pack||!Array.isArray(pack.questions)){document.getElementById('menu').textContent='Soru verileri bulunamadı.';return}
const qs=pack.questions, checkId=pack.id||'check-liste-default', profile=new URLSearchParams(location.search).get('profile')||'default';
/* Sidebar formatting is only for actual four-choice quizzes; Tuana 2 uses a natural inline answer button at the end of each question. */
document.body.classList.toggle('has-graded-quiz',qs.some(q=>Array.isArray(q.choices)&&q.choices.length>=4));
let current=Math.max(0,qs.findIndex(q=>'#'+q.id===decodeURIComponent(location.hash))), done={},answers={},viewedAnswers={};
const key=type=>['dotem-checkliste-v2',checkId,profile,type].join(':');
// Preserve local work when a checklist receives a new, anonymous package id.
// Only migrate if exactly one other compatible saved checklist exists on this browser.
(function migrateLegacyWork(){
 if(window.CHECKLIST_PACK)return; // Local course IDs must never be merged across learners.
 try{
  const head='dotem-checkliste-v2:',tail=':'+profile+':';
  const questionIds=new Set(qs.map(q=>q.id)),sources=new Set();
  for(let i=0;i<localStorage.length;i++){
   const storedKey=localStorage.key(i);
   if(!storedKey||!storedKey.startsWith(head))continue;
   const cut=storedKey.indexOf(tail,head.length);if(cut<0)continue;
   const candidate=storedKey.slice(head.length,cut);
   if(!candidate||candidate===checkId)continue;
   const type=storedKey.slice(cut+tail.length);
   if(type.startsWith('board:')&&questionIds.has(type.slice(6)))sources.add(candidate);
   else if(type==='done'){
    try{
     const progress=JSON.parse(localStorage.getItem(storedKey)||'{}');
     if(Object.keys(progress).some(q=>questionIds.has(q)))sources.add(candidate);
    }catch{}
   }
  }
  if(sources.size!==1)return;
  const legacyId=[...sources][0];
  for(const type of ['done',...qs.map(q=>'board:'+q.id)]){
   const dest=key(type),src=head+legacyId+tail+type;
   const value=localStorage.getItem(src);
   if(value!==null&&localStorage.getItem(dest)===null)localStorage.setItem(dest,value);
  }
 }catch(err){console.warn('Önceki çözüm kayıtları taşınamadı',err)}
})();
try{done=JSON.parse(localStorage.getItem(key('done'))||'{}')||{}}catch{}
try{answers=JSON.parse(localStorage.getItem(key('answers'))||'{}')||{}}catch{}
try{viewedAnswers=JSON.parse(localStorage.getItem(key('viewed-answers'))||'{}')||{}}catch{}
const pages=[...new Set(qs.map(q=>q.page))];
pages.forEach(p=>{let o=document.createElement('option');o.value=p;o.textContent='Sayfa '+p;$('pageSelect').append(o)});
const saveDone=()=>{try{localStorage.setItem(key('done'),JSON.stringify(done))}catch{}};
const saveAnswers=()=>{try{localStorage.setItem(key('answers'),JSON.stringify(answers))}catch{}};
const saveViewedAnswers=()=>{try{localStorage.setItem(key('viewed-answers'),JSON.stringify(viewedAnswers))}catch{}};

/* Özel kitap kırpımları: Her dosya yalnızca kullanıcının tarayıcısındaki IndexedDB'de tutulur.
   GitHub'a veya herhangi bir sunucuya gönderilmez. */
const privateInput=$('privateImagesInput'), privateButton=$('importPrivateImages'), privateHint=$('privateImagesHint');
let privateDbPromise=null, privateUrl=null, privateImageSequence=0;
function privateDb(){
 if(privateDbPromise)return privateDbPromise;
 privateDbPromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('Tarayıcı yerel görsel saklamayı desteklemiyor'));return}
  const request=indexedDB.open('check-liste-private-figures-v1',1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('files'))request.result.createObjectStore('files')};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error('Görsel veritabanı açılamadı'));
 });
 return privateDbPromise;
}
async function privateImage(name){
 const db=await privateDb();
 return new Promise((resolve,reject)=>{
  const r=db.transaction('files','readonly').objectStore('files').get(checkId+':'+name);
  r.onsuccess=()=>resolve(r.result||null);
  r.onerror=()=>reject(r.error);
 });
}
async function displayPrivateImage(name,serial){
 const status=$('privateImageStatus');
 try{
  const blob=await privateImage(name);
  if(serial!==privateImageSequence)return;
  if(!blob){if(status){status.hidden=false;status.textContent='Özel görsel henüz yüklenmedi: '+name+(pack.id==='lambacher-schweizer-7-nrw'?'. Ana sayfa → 7. sınıf → Yükle bölümünden ZIP paketini seç.':'. Soldaki “Görselleri içe aktar” düğmesini kullan.')}return}
  privateUrl=URL.createObjectURL(blob);
  $('figure').src=privateUrl;$('figure').hidden=false;
  if(status){status.hidden=false;status.textContent='Özel görsel, bu cihazda saklanıyor: '+name}
 }catch(err){
  if(serial!==privateImageSequence)return;
  if(status){status.hidden=false;status.textContent='Özel görsel açılamadı: '+(err.message||err)}
 }
}
if(privateButton&&privateInput){
 const hasAssets=qs.some(q=>q.privateImageFile);
 const isGrade7=pack.id==='lambacher-schweizer-7-nrw';
 privateButton.hidden=!hasAssets||isGrade7;
 if(privateHint){privateHint.hidden=!hasAssets||isGrade7;privateHint.textContent='ZIP arşivini açıp PNG/JPG dosyalarını seç. Görseller yalnızca bu tarayıcıda saklanır.'}
 privateButton.addEventListener('click',()=>privateInput.click());
 privateInput.addEventListener('change',async()=>{
  const files=[...privateInput.files].filter(f=>/^image\/(png|jpeg|webp)$/.test(f.type)&&f.size<12000000);
  if(!files.length){if(privateHint)privateHint.textContent='PNG/JPG dosyası seçilmedi.';return}
  privateButton.disabled=true;
  if(privateHint)privateHint.textContent=files.length+' görsel içe aktarılıyor…';
  try{
   const db=await privateDb();
   await new Promise((resolve,reject)=>{
    const tx=db.transaction('files','readwrite'),store=tx.objectStore('files');
    for(const file of files)store.put(file,checkId+':'+file.name);
    tx.oncomplete=resolve;
    tx.onerror=()=>reject(tx.error||new Error('Kayıt hatası'));
    tx.onabort=()=>reject(tx.error||new Error('Kayıt iptal edildi'));
   });
   if(privateHint)privateHint.textContent=files.length+' görsel bu tarayıcıya kaydedildi. Başka cihazda tekrar içe aktarılmalıdır.';
   open(current);
  }catch(err){
   if(privateHint)privateHint.textContent='Görseller kaydedilemedi: '+(err.message||err);
  }finally{privateButton.disabled=false;privateInput.value=''}
 });
}

function questionLabel(q){
 if(q.kind==='beispiel')return 'Örnek '+String(q.number).replace(/^Beispiel\s*/,'');
 if(q.kind==='figure')return 'Ek görsel';
 return /^\d/.test(String(q.number))?'Soru '+q.number:String(q.number);
}
function drawMenu(){
 const pg=$('pageSelect').value;
 const s=$('search').value.trim().toLocaleLowerCase('tr');
 let lastPage=null, visible=0;
 $('menu').replaceChildren();
 for(let i=0;i<qs.length;i++){
  const q=qs[i];
  if(pg!=='all'&&String(q.page)!==pg)continue;
  if(s&&!([q.id,q.german,q.turkish,questionLabel(q)].join(' ').toLocaleLowerCase('tr').includes(s)))continue;
  // Sayfa, açılır menüde seçiliyse ikinci bir başlık basma.
  if(pg==='all'&&q.page!==lastPage){
   const heading=document.createElement('div');
   heading.className='group';heading.textContent='Sayfa '+q.page;
   $('menu').append(heading);lastPage=q.page;
  }
  const b=document.createElement('button');
  b.type='button';b.className='item'+(done[q.id]?' done':'')+(i===current?' active':'');
  b.textContent=(done[q.id]?'✓ ':'')+questionLabel(q)+(q.star?' ★':'')+(q.plus?' +':'');
  b.onclick=()=>open(i);$('menu').append(b);visible++;
 }
 if(!visible){
  const message=document.createElement('p');
  message.className='small';message.textContent='Uygun soru bulunamadı.';
  $('menu').append(message);
 }
 const n=qs.filter(q=>done[q.id]).length;
 $('progressText').textContent=n+' / '+qs.length+' tamamlandı';
 $('progressBar').style.width=100*n/qs.length+'%';
}
/* v1.44.19: "Tamamlandı" is a manual progress marker, never a graded
 * answer or solution-viewing gate. Keep quiz grading independent from progress.
 * Both checkboxes stay usable and mirror the same saved per-question state.
 */
function applyCompletionLock(q){
 const completed=!!done[q.id];
 const primary=$('done'),mirrored=$('quizDone');
 primary.disabled=false;
 primary.checked=completed;
 if(mirrored){
  mirrored.disabled=false;
  mirrored.checked=completed;
 }
}
function renderQuiz(q){
 const note=$('calculatorNote');
 if(note){
  note.hidden=!q.calculatorNote;
  note.textContent=q.calculatorNote||'';
  if(q.calculatorAllowed!==undefined)note.dataset.allowed=q.calculatorAllowed?'yes':'no';
 }
 const panel=$('quizPanel'), options=$('quizChoices'), message=$('quizFeedback'), detail=$('quizExplanation');
 if(!panel||!options)return;
 const solutionMode=q.answerMode==='worked-solution';
 const hasQuiz=!solutionMode&&Array.isArray(q.choices)&&q.choices.length>=4;
 panel.hidden=!hasQuiz;
 const action=$('answerAction'),heading=$('quizHeading'),inline=$('answerInline');
 // A pack may hide all solutions or show the button only on cards with a worked example.
 const unavailable=!!pack.hideSolutions||!!(pack.onlySolvedAnswers&&!q.solution);
 if(inline)inline.hidden=unavailable;
 if(action)action.hidden=unavailable;
 if(heading)heading.textContent=solutionMode?'Açıklamalı çözüm':'Yanıtını seç · 4 seçenek';
 options.hidden=!hasQuiz;
 if(message)message.hidden=!hasQuiz;
 if(detail)detail.hidden=!hasQuiz;
 if(solutionMode){
  options.replaceChildren();
  if(message)message.textContent='';
  applyCompletionLock(q);
  return;
 }
 if(!hasQuiz){options.replaceChildren();if(detail)detail.hidden=true;applyCompletionLock(q);return}
 options.replaceChildren();
 q.choices.forEach((choice,index)=>{
  const lab=document.createElement('label');lab.className='quiz-option';
  const input=document.createElement('input');
  input.type='radio';input.name='checkliste-answer-'+q.id;
  input.value=choice.value;input.checked=answers[q.id]===choice.value;
  const span=document.createElement('span');
  span.textContent=String.fromCharCode(65+index)+') '+choice.label;
  lab.append(input,span);options.append(lab);
  input.addEventListener('change',()=>{
   answers[q.id]=choice.value;saveAnswers();
   // Changing an answer never silently removes the user's completed mark.
   renderQuiz(q);
  });
 });
 const selected=answers[q.id],isCorrect=selected===q.correctAnswer;
 message.textContent=!selected?'Önce kendi çözümünü yap, sonra bir yanıt seç.':
  isCorrect?'Doğru yanıt!':'Yanlış yanıt. Çözümünü kontrol edip tekrar dene.';
 message.className='quiz-feedback'+(selected?(isCorrect?' correct':' incorrect'):'');
 if(detail){
  detail.hidden=!isCorrect||!q.explanation;
  detail.textContent=isCorrect?(q.explanation||''):'';
 }
 const notes=$('quizExtraNotes');
 if(notes){notes.hidden=!q.notes;notes.textContent=q.notes||''}
 applyCompletionLock(q);
}
/* v1.38.2: Aynı sayfada, yataya genişleyen ve gerektiğinde sütunlara ayrılan çözüm penceresi. */
const solutionOverlay=$('solutionOverlay'),solutionDialog=$('solutionDialog'),
      solutionColumns=$('solutionColumns'),solutionClose=$('solutionClose');
let solutionBlocks=[],solutionRequest=0,previousBodyOverflow='',returnFocus=null,tuanaSolutionsPromise=null;
function closeSolution(){
 if(!solutionOverlay||solutionOverlay.hidden)return;
 solutionOverlay.hidden=true;
 solutionRequest++;
 solutionBlocks=[];
 solutionColumns.replaceChildren();
 document.body.style.overflow=previousBodyOverflow;
 if(returnFocus&&returnFocus.isConnected)try{returnFocus.focus({preventScroll:true})}catch{}
}
function renderSolutionPieces(items){
 solutionBlocks=items.map(item=>{
  const el=document.createElement('div');
  el.className='solution-piece'+(item.conclusion?' solution-conclusion':'');
  if(window.CheckMath)window.CheckMath.render(el,item.text);
  else el.textContent=item.text;
  return el;
 });
 layoutSolutionColumns();
}
function layoutSolutionColumns(){
 if(!solutionOverlay||solutionOverlay.hidden||!solutionBlocks.length)return;
 const viewportWidth=Math.max(280,window.innerWidth);
 const widthLimit=Math.max(250,Math.min(1540,Math.floor(viewportWidth*.95)));
 const heightLimit=Math.max(145,Math.floor(window.innerHeight*.9-100));
 const gutter=32,sidePadding=50,minColumnWidth=275,targetWidth=410;
 const maxColumns=Math.min(4,Math.max(1,Math.floor((widthLimit-sidePadding+gutter)/(minColumnWidth+gutter))));
 const probe=document.createElement('div');
 probe.className='solution-column';
 probe.style.cssText='position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;display:flex;flex-direction:column;gap:10px;padding:2px 0;box-sizing:border-box;';
 document.body.appendChild(probe);
 let best=null;
 try{
  for(let n=1;n<=maxColumns;n++){
   const w=Math.max(210,Math.min(targetWidth,Math.floor((widthLimit-sidePadding-(n-1)*gutter)/n)));
   probe.style.width=w+'px';
   const heights=solutionBlocks.map(el=>{
    probe.appendChild(el);
    return Math.ceil(el.getBoundingClientRect().height)+10;
   });
   const indexes=[];let col=0,used=0,maxUsed=0;
   for(const [i,h] of heights.entries()){
    if(used>0&&used+h>heightLimit&&col<n-1){
     maxUsed=Math.max(maxUsed,used);col++;used=0;
    }
    indexes[i]=col;used+=h;
   }
   maxUsed=Math.max(maxUsed,used);
   best={n,w,indexes,maxUsed};
   if(maxUsed<=heightLimit)break;
  }
 }finally{probe.remove()}
 if(!best)return;
 const {n,w,indexes}=best;
 solutionDialog.style.width=Math.min(widthLimit,n*w+(n-1)*gutter+sidePadding)+'px';
 solutionColumns.style.setProperty('--solution-cols',String(n));
 solutionColumns.style.setProperty('--solution-height',heightLimit+'px');
 solutionColumns.replaceChildren();
 const cols=[];
 for(let k=0;k<n;k++){
  const c=document.createElement('div');c.className='solution-column';cols.push(c);
  solutionColumns.append(c);
 }
 solutionBlocks.forEach((block,i)=>cols[indexes[i]].append(block));
 solutionColumns.scrollTop=0;
}
function plainSolutionParts(raw){
 const text=Array.isArray(raw)?raw.join('\n'):String(raw||'');
 const segments=text.split(/\n+/).map(t=>t.trim()).filter(Boolean);
 return (segments.length?segments:['Bu soru için açıklamalı çözüm henüz eklenmedi.']).map(t=>({
  text:t,conclusion:/^(?:Sonuç|Ergebnis|Result)\s*:/i.test(t)
 }));
}
function loadTuanaSolutions(){
 if(window.TUANA2_SOLUTIONS)return Promise.resolve(window.TUANA2_SOLUTIONS);return Promise.reject(Error('Solution data not included in local ZIP'));
 if(!tuanaSolutionsPromise){
  tuanaSolutionsPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.src='./sets/tuana-2/solutions.js?v=1.38.2';
   script.onload=()=>window.TUANA2_SOLUTIONS?resolve(window.TUANA2_SOLUTIONS):reject(Error('Tuana çözüm verisi eksik'));
   script.onerror=()=>reject(Error('Tuana çözüm dosyası yüklenemedi'));
   document.head.appendChild(script);
  }).catch(e=>{tuanaSolutionsPromise=null;throw e});
 }
 return tuanaSolutionsPromise;
}
async function openSolution(q){
 const floating=window.CheckListeFloatingSolution;
 if(!floating&&!solutionOverlay)return;
 const token=++solutionRequest;
 const lng=$('uiLanguage')?.value||'tr';
 if(floating){
  floating.open();
  floating.render([{text:'Çözüm yükleniyor…'}]);
 }else{
  returnFocus=document.activeElement;
  previousBodyOverflow=document.body.style.overflow;
  $('solutionHeading').textContent=q.kind==='operator'?q.number:(lng==='de'?'Lösung':lng==='en'?'Solution':'Çözüm');
  solutionOverlay.hidden=false;
  document.body.style.overflow='hidden';
  renderSolutionPieces([{text:'Çözüm yükleniyor…'}]);
  try{solutionClose.focus({preventScroll:true})}catch{}
 }
 let items=[];
 if(pack.id==='tuana-2-vorabitur-2026'&&q.kind==='operator'){
  // Bir dil ifadesinin anlamı soruluyor; örnek veya işlem adımı gösterme.
  items=plainSolutionParts(q.explanation);
 }else if(pack.id==='tuana-2-vorabitur-2026'){
  try{
   const book=await loadTuanaSolutions();
   if(token!==solutionRequest||(floating&&!floating.isOpen())||(!floating&&solutionOverlay.hidden))return;
   const entry=book.math?.[q.id];
   if(entry){
    items=entry.steps.map(step=>({text:String(step),conclusion:false}));
    if(entry.conclusion)items.push({text:'Sonuç: '+entry.conclusion,conclusion:true});
   }
  }catch(error){
   console.warn('Çözüm paketi yüklenemedi:',error);
  }
 }
 if(!items.length){
  const raw=q.solution||q.explainedSolution||q.explanation||q.answer||q.correctAnswerText||'';
  items=plainSolutionParts(raw);
 }
 if(token!==solutionRequest||(floating&&!floating.isOpen())||(!floating&&solutionOverlay.hidden))return;
 if(floating)floating.render(items);
 else renderSolutionPieces(items);
 if(q.answerMode==='worked-solution'){
  viewedAnswers[q.id]=true;
  saveViewedAnswers();
  applyCompletionLock(q);
 }
}
if(solutionOverlay){
 solutionClose.addEventListener('click',closeSolution);
 solutionOverlay.addEventListener('click',event=>{if(event.target===solutionOverlay)closeSolution()});
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!solutionOverlay.hidden){event.preventDefault();closeSolution()}
 });
 let solutionResizeFrame=0;
 window.addEventListener('resize',()=>{
  if(solutionOverlay.hidden||!solutionBlocks.length)return;
  cancelAnimationFrame(solutionResizeFrame);
  solutionResizeFrame=requestAnimationFrame(layoutSolutionColumns);
 });
}
if($('answerAction')){
 $('answerAction').addEventListener('click',()=>{
  const q=qs[current];
  if(pack.hideSolutions||(pack.onlySolvedAnswers&&!q.solution))return;
  void openSolution(q);
 });
}
if($('quizDone')){
 $('quizDone').addEventListener('change',e=>{
  const q=qs[current];
  done[q.id]=e.target.checked;
  applyCompletionLock(q);
  saveDone();drawMenu();
 });
}
window.openChecklistQuestion=(i)=>open(i);
window.openChecklistSolution=()=>openSolution(qs[current]);
function open(i){
 if(i<0||i>=qs.length)return;
 current=i;let q=qs[i];$('qid').textContent='Sayfa '+q.page+' · '+questionLabel(q)+(q.star?' ★':'')+(q.plus?' +':'');$('qtitle').textContent='';
 if(window.CheckMath){
  window.CheckMath.render($('german'),q.german);
  window.CheckMath.render($('turkish'),q.turkish);
 }else{
  $('german').textContent=q.german;$('turkish').textContent=q.turkish;
 }
 $('done').checked=!!done[q.id];
 renderQuiz(q);
 if(window.CheckListeFloatingSolution)window.CheckListeFloatingSolution.onQuestionChange(q);
 $('prev').disabled=i===0;$('next').disabled=i===qs.length-1;
 const src=q.figureImage||q.sourceImage||q.image||'';
 const serial=++privateImageSequence;
 if(privateUrl){URL.revokeObjectURL(privateUrl);privateUrl=null}
 $('figure').classList.remove('zoom');$('figure').hidden=false;
 const imgStatus=$('privateImageStatus');
 if(imgStatus){imgStatus.hidden=true;imgStatus.textContent=''}
 if(src){$('pictures').hidden=false;$('figure').src=src}
 else if(q.privateImageFile){
  $('pictures').hidden=false;$('figure').hidden=true;$('figure').removeAttribute('src');
  displayPrivateImage(q.privateImageFile,serial);
 }else{$('pictures').hidden=true;$('figure').removeAttribute('src')}
 history.replaceState(null,'','#'+q.id);drawMenu();if(window.loadBoard)window.loadBoard();
 if(window.CheckListePdfAttachment&&q.pdfFilePage)window.CheckListePdfAttachment.show(q);
}
$('done').onchange=e=>{
 const q=qs[current];
 done[q.id]=e.target.checked;
 applyCompletionLock(q);
 saveDone();drawMenu();
};
$('prev').onclick=()=>open(current-1);$('next').onclick=()=>open(current+1);
$('pageSelect').onchange=()=>{const p=$('pageSelect').value;if(p!=='all'){let i=qs.findIndex(q=>String(q.page)===p);if(i>=0)open(i)}else drawMenu()};
$('search').oninput=drawMenu; // Büyütme ortak çerçevedeki ışık kutusu ile yönetilir.
const area=$('boardArea'),canvas=$('board'),ctx=canvas.getContext('2d');
// Live strokes use a transparent drawing layer. Finished work stays cached.
const liveCanvas=document.createElement('canvas');
liveCanvas.className='check-live-ink';
liveCanvas.setAttribute('aria-hidden','true');
liveCanvas.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none;touch-action:none;z-index:2;background:transparent;';
area.appendChild(liveCanvas);
const liveCtx=liveCanvas.getContext('2d',{alpha:true});
let liveInkFrame=0;
let objects=[],selected=[],tool='pen',drag=null,holding=null,preview=null,holdTimer=null,pan={x:0,y:0},zoom=1,activePointers=new Map(),raf=0,inkWidth=2.25;
const INK_COLORS=['#111111','#d62d35','#2364c9','#228044','#8a9297'];
let activeInkColor=INK_COLORS[0],activeInkStyle='solid';
try{
 const brush=JSON.parse(localStorage.getItem(key('brush'))||'{}');
 if(INK_COLORS.includes(brush.color))activeInkColor=brush.color;
 if(['solid','dashed'].includes(brush.style))activeInkStyle=brush.style;
}catch{}
function brushSnapshot(){return{color:activeInkColor,strokeStyle:activeInkStyle}}
function saveBrush(){try{localStorage.setItem(key('brush'),JSON.stringify({color:activeInkColor,style:activeInkStyle}))}catch{}}
function syncBrushControls(){
 for(const b of document.querySelectorAll('[data-ink-color]')){
  const on=b.dataset.inkColor===activeInkColor;
  b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
 }
 for(const b of document.querySelectorAll('[data-stroke-style]')){
  const on=b.dataset.strokeStyle===activeInkStyle;
  b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));
 }
}
for(const b of document.querySelectorAll('[data-ink-color]')){
 b.addEventListener('click',()=>{
  if(!INK_COLORS.includes(b.dataset.inkColor))return;
  activeInkColor=b.dataset.inkColor;saveBrush();syncBrushControls();
 });
}
for(const b of document.querySelectorAll('[data-stroke-style]')){
 b.addEventListener('click',()=>{
  if(!['solid','dashed'].includes(b.dataset.strokeStyle))return;
  activeInkStyle=b.dataset.strokeStyle;saveBrush();syncBrushControls();
 });
}
syncBrushControls();
const RIGHT_FORCE_MS=700,RIGHT_MOVE_TOLERANCE=6;
const LONG_DOT_MS=650,LONG_DOT_TOLERANCE=7;
// v1.44.32 — Constant-size tap dots. Resize a selected dot using handles.
const PRESS_DOT_MOVE_PX=2.2, PRESS_DOT_INITIAL_PX=1.5;
const INK_SAMPLE_SCREEN_PX=.28;
const dotRadius=()=>PRESS_DOT_INITIAL_PX/Math.max(zoom,.001);
let longDotTimer=null;
function cancelLongDot(){if(longDotTimer!==null){clearTimeout(longDotTimer);longDotTimer=null}}
function makeDot(p,brush=brushSnapshot()){
 objects.push({kind:'dot',pts:[{...p}],radius:dotRadius(),color:brush.color,strokeStyle:brush.strokeStyle});
 latestInkIndex=-1;selected=[];saveBoard();repaint();
}
function armLongDot(down){
 cancelLongDot();
 longDotTimer=setTimeout(()=>{
  longDotTimer=null;
  if(drag===down&&down.kind==='dot-pending')down.ready=true;
 },LONG_DOT_MS);
}
let rightForceTimer=null,latestInkIndex=-1;
const UNDO_DEPTH=5;
let undoHistory=[],savedObjectsSnapshot='[]';
function objectSnapshot(){return JSON.stringify(objects)}
function rememberChange(){
 const after=objectSnapshot();
 if(after===savedObjectsSnapshot)return;
 undoHistory.push(savedObjectsSnapshot);
 if(undoHistory.length>UNDO_DEPTH)undoHistory.shift();
 savedObjectsSnapshot=after;
}
function undoBoard(){
 if(holding||drag)finish(null,true);
 if(!undoHistory.length)return;
 try{objects=JSON.parse(undoHistory.pop())}catch{return}
 savedObjectsSnapshot=objectSnapshot();
 selected=[];latestInkIndex=-1;clearPending();cancelRightForce();
 saveBoard({recordUndo:false});repaint();
}
function cancelRightForce(){if(rightForceTimer!==null){clearTimeout(rightForceTimer);rightForceTimer=null}}
/* v1.44.39 — Large solution boards are stored in IndexedDB (not the
 * roughly 5 MB localStorage shared by every question). Never remove the
 * legacy copy until the database transaction has committed successfully.
 * Key is unchanged: set + profile + question ID, so work stays isolated.
 */
const BOARD_DB_NAME='check-liste-solution-boards-v1';
let boardDbPromise=null,boardWriteQueue=Promise.resolve(),boardLoadToken=0,boardLoading=false;
function boardKey(){return key('board:'+qs[current].id)}
function openBoardDb(){
 if(boardDbPromise)return boardDbPromise;
 boardDbPromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('IndexedDB desteklenmiyor'));return}
  const request=indexedDB.open(BOARD_DB_NAME,1);
  request.onupgradeneeded=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains('boards'))db.createObjectStore('boards');
  };
  request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db)};
  request.onerror=()=>reject(request.error||new Error('Veritabanı açılamadı'));
  request.onblocked=()=>reject(new Error('Veritabanı başka sekmede kilitli'));
 }).catch(err=>{boardDbPromise=null;throw err});
 return boardDbPromise;
}
async function boardDbOperation(mode,keyName,value){
 const db=await openBoardDb();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('boards',mode);
  const store=tx.objectStore('boards');
  let result;
  const request=mode==='readonly'?store.get(keyName):store.put(value,keyName);
  request.onsuccess=()=>{result=request.result};
  tx.oncomplete=()=>resolve(result);
  tx.onerror=()=>reject(tx.error||new Error('Çizim veritabanı işlemi başarısız'));
  tx.onabort=()=>reject(tx.error||new Error('Çizim kaydı iptal edildi'));
 });
}
function localBoard(keyName){
 try{return localStorage.getItem(keyName)}catch{return null}
}
function reportBoardError(error){
 console.error('Çözüm panosu kaydı başarısız:',error);
 const status=$('exportStatus');
 if(status)status.textContent='UYARI: Çizim kaydedilemedi. Bu sekmeyi kapatmayın; tarayıcı depolama izinlerini kontrol edin.';
}
function queueBoardWrite(keyName,payload){
 // Capture the complete JSON now; later question changes cannot alter it.
 const task=boardWriteQueue.catch(()=>{}).then(async()=>{
  try{
   await boardDbOperation('readwrite',keyName,payload);
   // The former localStorage copy must only be deleted AFTER a durable write.
   try{localStorage.removeItem(keyName)}catch{}
  }catch(error){
   // Private browsing / restricted environments: retain legacy fallback.
   try{localStorage.setItem(keyName,payload)}
   catch(localError){reportBoardError(localError);throw error}
  }
 });
 boardWriteQueue=task;
 task.catch(reportBoardError);
 return task;
}
async function readBoardPayload(keyName){
 await boardWriteQueue.catch(()=>{});
 try{
  const saved=await boardDbOperation('readonly',keyName);
  if(typeof saved==='string')return saved;
 }catch(error){console.warn('IndexedDB okunamadı; eski kayıt deneniyor:',error)}
 const legacy=localBoard(keyName);
 if(legacy!==null){
  // Migrate old boards safely and free their localStorage quota.
  await queueBoardWrite(keyName,legacy).catch(()=>{});
 }
 return legacy;
}
window.CheckListeBoardStorage={
 read:readBoardPayload,
 flush:()=>boardWriteQueue.catch(()=>{})
};
function saveBoard({recordUndo=true}={}){
 let payload;
 try{payload=JSON.stringify({objects,pan,zoom})}catch(error){reportBoardError(error);return false}
 if(recordUndo)rememberChange();else savedObjectsSnapshot=objectSnapshot();
 void queueBoardWrite(boardKey(),payload);
 return true;
}
function applyBoardPayload(payload){
 try{
  const v=JSON.parse(payload||'{}');
  objects=Array.isArray(v.objects)?v.objects:[];
  pan=v.pan||{x:0,y:0};
  zoom=Number.isFinite(v.zoom)?Math.max(.001,Math.min(4,v.zoom)):1;
 }catch(error){
  console.warn('Çözüm kaydı okunamadı; kayıt silinmedi:',error);
  objects=[];pan={x:0,y:0};zoom=1;
 }
 undoHistory=[];savedObjectsSnapshot=objectSnapshot();updateZoomUI();repaint();
}
window.loadBoard=function(){
 cancelRightForce();cancelLongDot();latestInkIndex=-1;
 holding=null;preview=null;shapeLock=null;drag=null;selected=[];
 clearTimeout(holdTimer);
 const token=++boardLoadToken,keyName=boardKey();
 boardLoading=true;
 // Immediate preview from existing legacy data (if any).
 applyBoardPayload(localBoard(keyName));
 void readBoardPayload(keyName).then(payload=>{
  if(token!==boardLoadToken||keyName!==boardKey())return;
  applyBoardPayload(payload);
 }).catch(error=>{
  console.error('Çözüm yüklenemedi:',error);
  const status=$('exportStatus');
  if(status)status.textContent='Çizimler yüklenemedi; eski kayıtlar korunuyor.';
 }).finally(()=>{
  if(token===boardLoadToken)boardLoading=false;
 });
};
/* v1.40.1 — Pano görseli: tek bir seçilebilir / taşınabilir / ölçeklenebilir nesne. */
const boardImageCache=new Map();
function imageForBoard(src){
 if(!src||typeof src!=='string')return null;
 const existing=boardImageCache.get(src);
 if(existing)return existing.complete&&existing.naturalWidth>0?existing:null;
 const im=new Image();
 boardImageCache.set(src,im);
 im.onload=()=>repaint();
 im.onerror=()=>{boardImageCache.delete(src);console.warn('Yapıştırılan resim yüklenemedi')};
 im.src=src;
 return im.complete&&im.naturalWidth>0?im:null;
}
function paintBoardImage(o,highlight=false){
 const im=imageForBoard(o.src);
 const p=o.pts||[];
 if(!im||p.length<4)return;
 const a=p[0],b=p[1],d=p[3];
 ctx.save();
 ctx.transform((b.x-a.x)/im.naturalWidth,(b.y-a.y)/im.naturalWidth,
               (d.x-a.x)/im.naturalHeight,(d.y-a.y)/im.naturalHeight,a.x,a.y);
 ctx.drawImage(im,0,0,im.naturalWidth,im.naturalHeight);
 ctx.restore();
 if(highlight){
  ctx.save();ctx.strokeStyle='#278bd2';ctx.lineWidth=2;ctx.setLineDash([7,5]);
  ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);
  for(let i=1;i<4;i++)ctx.lineTo(p[i].x,p[i].y);
  ctx.closePath();ctx.stroke();ctx.restore();
 }
}
function imagePolygonContains(p,pts){
 if(!pts||pts.length<4)return false;
 let hit=false;
 for(let i=0,j=3;i<4;j=i++){
  const a=pts[i],b=pts[j];
  if((a.y>p.y)!==(b.y>p.y)&&
     p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
 }
 return hit;
}
async function pasteBoardImage(file){
 if(!file||!/^image\/(?:png|jpeg|webp|gif|bmp)$/i.test(file.type))return;
 const url=URL.createObjectURL(file);
 try{
  const im=new Image();
  await new Promise((resolve,reject)=>{
   im.onload=resolve;im.onerror=()=>reject(new Error('Resim okunamadı'));im.src=url;
  });
  // Keep clipboard content local and compress it before localStorage persistence.
  const MAX_SOURCE_EDGE=1600;
  const factor=Math.min(1,MAX_SOURCE_EDGE/Math.max(im.naturalWidth,im.naturalHeight));
  const width=Math.max(1,Math.round(im.naturalWidth*factor));
  const height=Math.max(1,Math.round(im.naturalHeight*factor));
  const temp=document.createElement('canvas');temp.width=width;temp.height=height;
  const target=temp.getContext('2d',{alpha:false});
  target.fillStyle='#fff';target.fillRect(0,0,width,height);
  target.drawImage(im,0,0,width,height);
  // JPEG is intentionally used to keep local storage and PDF export manageable.
  const src=temp.toDataURL('image/jpeg',0.82);
  const roomW=Math.max(120,area.clientWidth-42);
  const roomH=Math.max(120,area.clientHeight-42);
  const fit=Math.min(1,roomW/width,roomH/height);
  const w=Math.max(40,Math.round(width*fit)),h=Math.max(40,Math.round(height*fit));
  const worldW=w/zoom,worldH=h/zoom;
  const x=(area.clientWidth/2-pan.x)/zoom-worldW/2;
  const y=(area.clientHeight/2-pan.y)/zoom-worldH/2;
  const obj={kind:'image',src,pts:[
   {x,y},{x:x+worldW,y},{x:x+worldW,y:y+worldH},{x,y:y+worldH}
  ]};
  const oldObjects=objects.slice(),oldSelected=selected.slice();
  objects.push(obj);selected=[objects.length-1];
  if(!saveBoard()){
   objects=oldObjects;selected=oldSelected;repaint();return;
  }
  imageForBoard(src);
  setTool('select');
  selected=[objects.length-1];
  repaint();
  const status=$('exportStatus');
  if(status)status.textContent='Resim yapıştırıldı. Seçim aracıyla taşıyabilir, köşelerinden boyutlandırabilirsin.';
 }catch(error){
  const status=$('exportStatus');
  if(status)status.textContent='Resim eklenemedi: '+String(error.message||error);
 }finally{URL.revokeObjectURL(url)}
}
/* v1.44.46 — Clipboard paste for desktop and iPad.
 * Read directly only on a user click (secure context + permission).
 * On iOS WebKit, fall back to a focused editable area for the native Paste menu.
 * All clipboard content remains local; existing image board storage is reused.
 */
async function pasteBoardText(value){
 const text=String(value||'').replace(/\r\n?/g,'\n').trim();
 if(!text)return false;
 const lines=text.split('\n').flatMap(line=>{
  const chunks=[];let rest=line;
  while(rest.length>90){chunks.push(rest.slice(0,90));rest=rest.slice(90)}
  chunks.push(rest);return chunks;
 }).slice(0,250);
 const fontSize=26,lineHeight=36,pad=20;
 const temp=document.createElement('canvas');
 const ctx=temp.getContext('2d');
 if(!ctx)throw new Error('Metin görüntüsü hazırlanamadı');
 ctx.font=fontSize+'px sans-serif';
 const maxLineWidth=Math.max(...lines.map(line=>ctx.measureText(line).width),200);
 const logicalWidth=Math.min(1800,Math.ceil(maxLineWidth+2*pad));
 const logicalHeight=Math.min(9000,lines.length*lineHeight+pad*2);
 // Avoid large data URLs by scaling down overly long text.
 const factor=Math.min(1,1800/logicalWidth,1600/logicalHeight);
 temp.width=Math.max(1,Math.round(logicalWidth*factor));
 temp.height=Math.max(1,Math.round(logicalHeight*factor));
 const g=temp.getContext('2d');
 g.fillStyle='white';g.fillRect(0,0,temp.width,temp.height);
 g.setTransform(factor,0,0,factor,0,0);
 g.font=fontSize+'px sans-serif';g.textBaseline='top';g.fillStyle='#111';
 lines.forEach((line,i)=>{const y=pad+i*lineHeight;if(y<logicalHeight)g.fillText(line,pad,y)});
 const blob=await new Promise(resolve=>temp.toBlob(resolve,'image/png'));
 if(!blob)throw new Error('Metin görüntüsü oluşturulamadı');
 await pasteBoardImage(blob);
 const status=$('exportStatus');
 if(status)status.textContent='Panodaki metin çözüm alanına eklendi.';
 return true;
}
async function pasteClipboardContents(data){
 if(!data)return false;
 const items=Array.from(data.items||[]);
 const image=items.find(item=>item.kind==='file'&&item.type.startsWith('image/'));
 if(image){
  const file=image.getAsFile();
  if(file){await pasteBoardImage(file);return true}
 }
 const value=data.getData?.('text/plain')||'';
 if(value)return pasteBoardText(value);
 return false;
}
const pasteButton=document.createElement('button');
pasteButton.type='button';pasteButton.id='pasteClipboard';
pasteButton.textContent='⎘ Yapıştır';pasteButton.title='Panodaki resim veya metni çözüm alanına ekle';
pasteButton.setAttribute('aria-label','Panodan çözüm alanına yapıştır');
pasteButton.className='tool';
pasteButton.style.cssText='touch-action:manipulation;white-space:nowrap;';
const pasteArea=document.createElement('div');
pasteArea.id='clipboardFallback';
pasteArea.hidden=true;
pasteArea.style.cssText='position:fixed;inset:0;z-index:9999;background:#0007;display:none;align-items:center;justify-content:center;padding:16px;';
pasteArea.innerHTML='<section style="max-width:430px;width:100%;padding:20px;background:white;border-radius:12px;box-shadow:0 12px 40px #0005;font:15px system-ui"><strong>Panodan yapıştır</strong><p style="line-height:1.5">iPad: Aşağıdaki alana uzun basıp <b>Yapıştır</b> seç. Alternatif olarak bir resim seçebilirsin.</p><div id="nativePasteTarget" contenteditable="true" role="textbox" aria-label="Buraya uzun bas ve Yapıştır seç" style="min-height:110px;padding:12px;border:2px solid #688b71;border-radius:8px;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text" data-placeholder="Buraya dokun ve Yapıştır seç"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" id="clipboardChooseImage">Resim seç</button><button type="button" id="clipboardClose">Kapat</button></div><input id="clipboardImageFile" type="file" accept="image/*" hidden></section>';
document.body.appendChild(pasteArea);
const nativeTarget=pasteArea.querySelector('#nativePasteTarget');
const fileInput=pasteArea.querySelector('#clipboardImageFile');
const openPasteFallback=()=>{
 pasteArea.hidden=false;pasteArea.style.display='flex';
 nativeTarget.textContent='';
 nativeTarget.focus();
};
const closePasteFallback=()=>{
 pasteArea.hidden=true;pasteArea.style.display='none';
 nativeTarget.blur();
};
pasteArea.querySelector('#clipboardClose').addEventListener('click',closePasteFallback);
pasteArea.addEventListener('click',e=>{if(e.target===pasteArea)closePasteFallback()});
pasteArea.querySelector('#clipboardChooseImage').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async()=>{
 const file=fileInput.files?.[0];
 if(file){closePasteFallback();await pasteBoardImage(file)}
 fileInput.value='';
});
nativeTarget.addEventListener('paste',e=>{
 e.preventDefault();e.stopPropagation();
 const data=e.clipboardData;
 closePasteFallback();
 void pasteClipboardContents(data).then(ok=>{
  if(!ok){const status=$('exportStatus');if(status)status.textContent='Panoda resim veya metin bulunamadı.'}
 }).catch(error=>{const status=$('exportStatus');if(status)status.textContent='Yapıştırma hatası: '+(error.message||error)});
});
nativeTarget.addEventListener('input',()=>{
 // Some iPads insert plain text without dispatching a paste event.
 const value=nativeTarget.innerText||nativeTarget.textContent||'';
 if(!value.trim())return;
 closePasteFallback();
 void pasteBoardText(value);
});
pasteButton.addEventListener('click',async()=>{
 const status=$('exportStatus');
 if(status)status.textContent='Pano okunuyor…';
 try{
  if(!navigator.clipboard)throw new Error('Doğrudan pano erişimi desteklenmiyor');
  if(typeof navigator.clipboard.read==='function'){
   const entries=await navigator.clipboard.read();
   for(const entry of entries){
    const type=entry.types.find(t=>t.startsWith('image/')&&/image\/(png|jpeg|webp|gif|bmp)/.test(t));
    if(type){
     const blob=await entry.getType(type);
     await pasteBoardImage(blob);
     return;
    }
    if(entry.types.includes('text/plain')){
     const blob=await entry.getType('text/plain');
     const value=await blob.text();
     if(value){await pasteBoardText(value);return}
    }
   }
  }
  if(typeof navigator.clipboard.readText==='function'){
   const value=await navigator.clipboard.readText();
   if(value){await pasteBoardText(value);return}
  }
  throw new Error('Panoya doğrudan erişilemedi');
 }catch(error){
  if(status)status.textContent='iPad veya tarayıcı pano erişimini sınırladı. Açılan alana uzun basıp Yapıştır seç.';
  openPasteFallback();
 }
});
const pasteToolbar=document.querySelector('.boardpanel .boardbar');
if(pasteToolbar){
 const eraserButton=$('eraser');
 if(eraserButton)eraserButton.insertAdjacentElement('afterend',pasteButton);
 else pasteToolbar.appendChild(pasteButton);
}

document.addEventListener('paste',event=>{
 const target=event.target;
 if(target&&((target instanceof HTMLInputElement)||(target instanceof HTMLTextAreaElement)||target.isContentEditable))return;
 if($('solutionOverlay')&&!$('solutionOverlay').hidden)return;
 if(!event.clipboardData)return;
 if(!(Array.from(event.clipboardData.items||[]).some(i=>i.kind==='file'&&i.type.startsWith('image/'))||event.clipboardData.getData('text/plain')))return;
 event.preventDefault();
 void pasteClipboardContents(event.clipboardData);
});

function point(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left-pan.x)/zoom,y:(e.clientY-r.top-pan.y)/zoom}}
function eventScreen(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
function length(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function segdist(p,a,b){let dx=b.x-a.x,dy=b.y-a.y,v=dx*dx+dy*dy,t=v?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/v)):0;return length(p,{x:a.x+dx*t,y:a.y+dy*t})}
function bounds(o){const a=o.pts||[];let xs=a.map(p=>p.x),ys=a.map(p=>p.y);if(!a.length)return{x:0,y:0,w:0,h:0};let x=Math.min(...xs),y=Math.min(...ys);if(o.kind==='dot'&&a.length===1){const rad=Number.isFinite(o.radius)?Math.max(1,o.radius):Math.max(2.4,inkWidth*1.1);return{x:x-rad,y:y-rad,w:rad*2,h:rad*2}}return {x,y,w:Math.max(1,Math.max(...xs)-x),h:Math.max(1,Math.max(...ys)-y)}}
function center(o){let r=bounds(o);return{x:r.x+r.w/2,y:r.y+r.h/2}}
function circlePoints(r,n=72){return Array.from({length:n+1},(_,i)=>({x:r.x+r.w/2+r.w/2*Math.cos(2*Math.PI*i/n),y:r.y+r.h/2+r.h/2*Math.sin(2*Math.PI*i/n)}))}
function rectPoints(r){return[{x:r.x,y:r.y},{x:r.x+r.w,y:r.y},{x:r.x+r.w,y:r.y+r.h},{x:r.x,y:r.y+r.h},{x:r.x,y:r.y}]}
function simplify(ps,tolerance){if(ps.length<=2)return ps.slice();let best=0,idx=0;for(let i=1;i<ps.length-1;i++){let d=segdist(ps[i],ps[0],ps.at(-1));if(d>best){best=d;idx=i}}if(best<tolerance)return [ps[0],ps.at(-1)];let a=simplify(ps.slice(0,idx+1),tolerance),b=simplify(ps.slice(idx),tolerance);return a.slice(0,-1).concat(b)}
function circleSweep(ps,c){
 let total=0,absolute=0,prev=Math.atan2(ps[0].y-c.y,ps[0].x-c.x);
 for(let i=1;i<ps.length;i++){
  const cur=Math.atan2(ps[i].y-c.y,ps[i].x-c.x);
  const delta=Math.atan2(Math.sin(cur-prev),Math.cos(cur-prev));
  total+=delta;absolute+=Math.abs(delta);prev=cur;
 }
 return{total,absolute,backwards:(absolute-Math.abs(total))/2};
}
function circumcircle(a,b,c){
 const aa=a.x*a.x+a.y*a.y,bb=b.x*b.x+b.y*b.y,cc=c.x*c.x+c.y*c.y;
 const d=2*(a.x*(b.y-c.y)+b.x*(c.y-a.y)+c.x*(a.y-b.y));
 if(Math.abs(d)<1e-5)return null;
 const x=(aa*(b.y-c.y)+bb*(c.y-a.y)+cc*(a.y-b.y))/d;
 const y=(aa*(c.x-b.x)+bb*(a.x-c.x)+cc*(b.x-a.x))/d;
 return{x,y,r:Math.hypot(a.x-x,a.y-y)};
}
function circularArc(ps,diag){
 const first=ps[0],last=ps[ps.length-1],chord=Math.hypot(last.x-first.x,last.y-first.y);
 if(chord<24)return null;
 // Fit a circle through stroke endpoints and the point furthest from their chord.
 let pivot=null,maxSagitta=0;
 for(let i=Math.floor(ps.length*.12);i<=Math.ceil(ps.length*.88);i++){
  const p=ps[i];
  const distance=Math.abs((p.x-first.x)*(last.y-first.y)-(p.y-first.y)*(last.x-first.x))/chord;
  if(distance>maxSagitta){maxSagitta=distance;pivot=p}
 }
 if(!pivot||maxSagitta<Math.max(8,chord*.075))return null;
 const fit=circumcircle(first,pivot,last);
 if(!fit||!Number.isFinite(fit.r)||fit.r<17||fit.r>diag*15)return null;
 let residual=0;
 for(const p of ps){const d=Math.hypot(p.x-fit.x,p.y-fit.y)-fit.r;residual+=d*d}
 if(Math.sqrt(residual/ps.length)/fit.r>.095)return null;
 const sweep=circleSweep(ps,fit);
 if(Math.abs(sweep.total)<.43||Math.abs(sweep.total)>5.87)return null;
 if(sweep.backwards>sweep.absolute*.13)return null;
 const a0=Math.atan2(first.y-fit.y,first.x-fit.x);
 const samples=Math.max(24,Math.ceil(Math.abs(sweep.total)*25));
 const pts=Array.from({length:samples+1},(_,i)=>{
  const angle=a0+sweep.total*i/samples;
  return{x:fit.x+fit.r*Math.cos(angle),y:fit.y+fit.r*Math.sin(angle)};
 });
 // Every point lies on one circle: a true circular arc, not a Bezier curve.
 return{kind:'arc',pts};
}
/* v1.44.25 — Bracket templates are editable vector paths. */
const BRACKET_TEMPLATES={
 'square-bracket-left':[[1,0],[0,0],[0,1],[1,1]],
 'square-bracket-right':[[0,0],[1,0],[1,1],[0,1]],
 'curly-bracket-left':[[1,0],[.6,0],[.28,.13],[.28,.35],[0,.5],[.28,.65],[.28,.87],[.6,1],[1,1]],
 'curly-bracket-right':[[0,0],[.4,0],[.72,.13],[.72,.35],[1,.5],[.72,.65],[.72,.87],[.4,1],[0,1]]
};
function samplePolyline(ps,n=40){
 if(ps.length<2)return ps.slice();
 const cumulative=[0];
 for(let i=1;i<ps.length;i++)cumulative.push(cumulative[i-1]+length(ps[i-1],ps[i]));
 const total=cumulative.at(-1);
 if(total<1e-6)return Array.from({length:n},()=>({...ps[0]}));
 let j=1;
 return Array.from({length:n},(_,i)=>{
  const target=total*i/(n-1);
  while(j<cumulative.length-1&&cumulative[j]<target)j++;
  const denom=Math.max(1e-9,cumulative[j]-cumulative[j-1]);
  const t=(target-cumulative[j-1])/denom;
  return{x:ps[j-1].x+(ps[j].x-ps[j-1].x)*t,
         y:ps[j-1].y+(ps[j].y-ps[j-1].y)*t};
 });
}
function bracketMatches(ps){
 if(ps.length<6)return [];
 const b=bounds({pts:ps});
 if(b.h<36||b.w<9||b.w>b.h*1.12)return [];
 if(length(ps[0],ps.at(-1))<b.h*.44)return [];
 const normalized=samplePolyline(ps.map(p=>({x:(p.x-b.x)/b.w,y:(p.y-b.y)/b.h})));
 const list=[];
 for(const [kind,template] of Object.entries(BRACKET_TEMPLATES)){
  const templateSamples=samplePolyline(template.map(([x,y])=>({x,y})));
  const score=sequence=>{
   let sum=0;
   for(let i=0;i<normalized.length;i++){
    const dx=normalized[i].x-sequence[i].x,dy=normalized[i].y-sequence[i].y;
    sum+=dx*dx+dy*dy;
   }
   return Math.sqrt(sum/normalized.length);
  };
  const error=Math.min(score(templateSamples),score(templateSamples.slice().reverse()));
  const pts=template.map(([x,y])=>({x:b.x+x*b.w,y:b.y+y*b.h}));
  list.push({kind,pts,error});
 }
 return list.sort((a,b)=>a.error-b.error);
}
function recognizeBracket(ps){
 const best=bracketMatches(ps)[0];
 return best&&best.error<.135?{kind:best.kind,pts:best.pts}:null;
}

function recognizer(ps){
 if(ps.length<6)return null;
 let totalLength=0;
 for(let i=1;i<ps.length;i++)totalLength+=length(ps[i-1],ps[i]);
 if(totalLength<45)return null;
 const box=bounds({pts:ps}),diag=Math.hypot(box.w,box.h);
 const endDistance=length(ps[0],ps[ps.length-1]);
 const lineError=ps.reduce((sum,p)=>sum+segdist(p,ps[0],ps[ps.length-1]),0)/ps.length;
 // A bracket can look like a vertical line; recognize its arms first.
 const bracket=recognizeBracket(ps);
 if(bracket)return bracket;
 if(endDistance>Math.max(18,diag*.18)&&lineError<Math.max(8,diag*.055)&&endDistance>32)
  return{kind:'line',pts:[ps[0],ps[ps.length-1]]};
 if(box.w>28&&box.h>28){
  const aspect=Math.min(box.w,box.h)/Math.max(box.w,box.h);
  const center={x:box.x+box.w/2,y:box.y+box.h/2};
  const radius=(box.w+box.h)/4;
  const turn=circleSweep(ps,center);
  let residual=0;
  for(const p of ps){const d=Math.hypot(p.x-center.x,p.y-center.y)-radius;residual+=d*d}
  const deviation=Math.sqrt(residual/ps.length)/radius;
  // A near-circle must be closed, round, and complete about 360 degrees.
  // This rejects rectangles, triangles, ellipses and most handwritten loops.
  const closed=endDistance<Math.max(15,diag*.17);
  if(closed&&aspect>=.78&&deviation<=.112&&
     Math.abs(turn.total)>=5.72&&Math.abs(turn.total)<=6.90&&
     turn.backwards<turn.absolute*.11){
    return{kind:'circle',pts:circlePoints({
      x:center.x-radius,y:center.y-radius,w:radius*2,h:radius*2
    })};
  }
  if(closed){
   const corners=[{x:box.x,y:box.y},{x:box.x+box.w,y:box.y},
    {x:box.x+box.w,y:box.y+box.h},{x:box.x,y:box.y+box.h}];
   const distances=corners.map(c=>Math.min(...ps.map(p=>length(p,c))));
   const edgeError=ps.reduce((sum,p)=>sum+Math.min(
    Math.abs(p.x-box.x),Math.abs(p.x-box.x-box.w),
    Math.abs(p.y-box.y),Math.abs(p.y-box.y-box.h)),0)/ps.length;
   // Corners must actually be visited; a rounded ellipse is not a rectangle.
   if(distances.every(d=>d<Math.min(diag*.14,Math.min(box.w,box.h)*.24))&&
      edgeError<Math.max(9,Math.min(box.w,box.h)*.12))
     return{kind:'rectangle',pts:rectPoints(box)};
   const vertices=simplify(ps,Math.max(12,diag*.15));
   if(vertices.length>=4&&vertices.length<=6){
    const v=vertices.slice(0,-1);
    if(v.length===3)return{kind:'triangle',pts:[...v,v[0]]};
   }
  }
 }
 if(totalLength>diag*1.06&&lineError>Math.max(7,diag*.055))
  return circularArc(ps,diag);
 return null;
}
// Forced recognition uses relative geometric fit scores, not the strict
// confidence thresholds used for ordinary left-button handwriting.
function nearestShape(ps){
 const valid=(ps||[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
 if(valid.length<2)return null;
 const first=valid[0],last=valid[valid.length-1];
 const box=bounds({pts:valid}),diag=Math.hypot(box.w,box.h);
 const endDist=length(first,last);
 if(diag<4)return{kind:'line',pts:[first,{x:last.x+.01,y:last.y+.01}]};
 // Ordinary recognition remains the first choice when it is confident.
 const certain=recognizer(valid);
 if(certain)return certain;
 let totalLength=0;
 for(let i=1;i<valid.length;i++)totalLength+=length(valid[i-1],valid[i]);
 const avg=fn=>valid.reduce((sum,p)=>sum+fn(p),0)/valid.length;
 const candidates=[];
 function offer(kind,pts,cost){
  if(pts&&Number.isFinite(cost))candidates.push({kind,pts,cost});
 }
 offer('line',[first,last],
  avg(p=>segdist(p,first,last))/diag*5+
  Math.max(0,totalLength/Math.max(1,endDist)-1.1)*.38);
 const corners=[
  {x:box.x,y:box.y},{x:box.x+box.w,y:box.y},
  {x:box.x+box.w,y:box.y+box.h},{x:box.x,y:box.y+box.h}
 ];
 const aspect=Math.min(box.w,box.h)/Math.max(box.w,box.h);
 const edgeError=avg(p=>Math.min(
  Math.abs(p.x-box.x),Math.abs(p.x-box.x-box.w),
  Math.abs(p.y-box.y),Math.abs(p.y-box.y-box.h)))/diag;
 const cornerMiss=corners.reduce((sum,c)=>sum+
  Math.min(...valid.map(p=>length(p,c))),0)/4/diag;
 if(aspect>.1)offer('rectangle',[...corners,{...corners[0]}],
  edgeError*6+cornerMiss*2.7+Math.min(1.5,endDist/diag)*1.1+
  (totalLength<1.5*(box.w+box.h)?1:0));
 const center={x:box.x+box.w/2,y:box.y+box.h/2};
 const radius=(box.w+box.h)/4;
 const radialError=Math.sqrt(avg(p=>(length(p,center)-radius)**2))/radius;
 const circleTurn=circleSweep(valid,center);
 if(aspect>.20)offer('circle',
  circlePoints({x:center.x-radius,y:center.y-radius,w:2*radius,h:2*radius}),
  radialError*2.5+(1-aspect)*1.1+
  Math.min(2,endDist/diag)*1.7+
  Math.abs(Math.abs(circleTurn.total)-2*Math.PI)/Math.PI*.6+
  circleTurn.backwards/Math.max(.1,circleTurn.absolute));
 // Approximate triangle corners via the most separated pair and the
 // point furthest from their connecting chord.
 const step=Math.max(1,Math.floor(valid.length/80));
 const sample=valid.filter((_,i)=>i%step===0);
 if(sample[sample.length-1]!==last)sample.push(last);
 let pair=[first,last],longest=0;
 for(let i=0;i<sample.length;i++){
  for(let j=i+1;j<sample.length;j++){
   const d=length(sample[i],sample[j]);
   if(d>longest){longest=d;pair=[sample[i],sample[j]]}
  }
 }
 let third=null,far=0;
 for(const p of sample){
  const d=segdist(p,pair[0],pair[1]);
  if(d>far){third=p;far=d}
 }
 if(third&&far>diag*.10){
  const tri=[pair[0],third,pair[1]];
  const err=avg(p=>Math.min(...[0,1,2].map(i=>
   segdist(p,tri[i],tri[(i+1)%3]))))/diag;
  offer('triangle',[...tri,{...tri[0]}],
   err*5+Math.min(1.5,endDist/diag)*1.1);
 }
 // Generate only true circular arcs, sampled from one fitted circumcircle.
 if(endDist>diag*.10){
  let pivot=null,sag=0;
  for(const p of valid){
   const d=segdist(p,first,last);
   if(d>sag){sag=d;pivot=p}
  }
  if(pivot&&sag>diag*.04){
   const fit=circumcircle(first,pivot,last);
   if(fit&&fit.r>4&&fit.r<diag*20){
    const turn=circleSweep(valid,fit);
    const abs=Math.abs(turn.total);
    if(abs>.25&&abs<6.1&&turn.backwards<turn.absolute*.35){
     const start=Math.atan2(first.y-fit.y,first.x-fit.x);
     const count=Math.max(24,Math.ceil(abs*26));
     const points=Array.from({length:count+1},(_,i)=>{
      const angle=start+turn.total*i/count;
      return{x:fit.x+fit.r*Math.cos(angle),y:fit.y+fit.r*Math.sin(angle)};
     });
     const rmse=Math.sqrt(avg(p=>(length(p,fit)-fit.r)**2))/fit.r;
     offer('arc',points,
      rmse*4+turn.backwards/Math.max(.1,turn.absolute)*2+
      Math.max(0,abs-5.4)*.3);
    }
   }
  }
 }
 for(const candidate of bracketMatches(valid)){
  if(candidate.error<.23)offer(candidate.kind,candidate.pts,candidate.error*3);
 }
 candidates.sort((a,b)=>a.cost-b.cost);
 return candidates[0]?
  {kind:candidates[0].kind,pts:candidates[0].pts}:
  {kind:'line',pts:[first,last]};
}
function resize(){
 // Saved work is crisp; live strokes use a lighter DPR for lower latency.
 const r=area.getBoundingClientRect();
 const d=Math.min(3,Math.max(2,window.devicePixelRatio||1));
 canvas.width=Math.round(r.width*d);canvas.height=Math.round(r.height*d);
 canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';
 const liveD=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 liveCanvas.width=Math.round(r.width*liveD);
 liveCanvas.height=Math.round(r.height*liveD);
 liveCanvas.style.width=r.width+'px';liveCanvas.style.height=r.height+'px';
 ctx.setTransform(d,0,0,d,0,0);repaint(true);
}
function lineObj(o,highlight=false,renderCtx=ctx){
 if(o.kind==='image'){paintBoardImage(o,highlight);return}
 const p=o.pts||[];if(!p.length)return;
 renderCtx.lineWidth=inkWidth;renderCtx.lineJoin='round';renderCtx.lineCap='round';
 const color=highlight?'#278bd2':(INK_COLORS.includes(o.color)?o.color:'#111111');
 const dash=highlight?[9,6]:(o.strokeStyle==='dashed'?[10,7]:[]);
 // A single click creates an actual dot object, with no pointer motion.
 if(p.length===1){
  const dotRadius=Number.isFinite(o.radius)?Math.max(.5,o.radius):Math.max(2.4,inkWidth*1.1);
  renderCtx.beginPath();renderCtx.arc(p[0].x,p[0].y,dotRadius,0,Math.PI*2);
  renderCtx.fillStyle=color;renderCtx.fill();return;
 }
 renderCtx.beginPath();renderCtx.moveTo(p[0].x,p[0].y);
 if(o.kind==='ink'&&p.length>2){
  // Interpolating curves follow each captured point and preserve small loops.
  for(let i=0;i<p.length-1;i++){
   const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];
   const segment=Math.hypot(c.x-b.x,c.y-b.y);
   const v1=Math.hypot(c.x-a.x,c.y-a.y)||1;
   const v2=Math.hypot(d.x-b.x,d.y-b.y)||1;
   const h=Math.min(segment*.34,segment*.64/6);
   renderCtx.bezierCurveTo(
    b.x+(c.x-a.x)/v1*h,b.y+(c.y-a.y)/v1*h,
    c.x-(d.x-b.x)/v2*h,c.y-(d.y-b.y)/v2*h,c.x,c.y);
  }
 }else{
  // Lines, rectangles, triangles and other geometric shapes stay precise.
  p.slice(1).forEach(t=>renderCtx.lineTo(t.x,t.y));
 }
 renderCtx.strokeStyle=color;renderCtx.setLineDash(dash);
 renderCtx.stroke();renderCtx.setLineDash([]);
}
function bboxAll(){
 if(!selected.length)return null;
 if(selected.length===1&&objects[selected[0]]?.kind==='dot'){
  const dot=objects[selected[0]],p=dot.pts?.[0];
  if(p){
   // A tiny dot needs well-separated handles for precise resizing.
   const half=Math.max(16/Math.max(zoom,.001),
    Number.isFinite(dot.radius)?dot.radius:1.5);
   return{x:p.x-half,y:p.y-half,w:half*2,h:half*2};
  }
 }
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const i of selected){
  const o=objects[i];if(!o)continue;
  const b=bounds(o);
  minX=Math.min(minX,b.x);minY=Math.min(minY,b.y);
  maxX=Math.max(maxX,b.x+b.w);maxY=Math.max(maxY,b.y+b.h);
 }
 if(!Number.isFinite(minX))return null;
 return{x:minX,y:minY,w:Math.max(1,maxX-minX),h:Math.max(1,maxY-minY)};
}
function handles(r){let x=r.x,y=r.y,w=r.w,h=r.h;return[{kind:'tl',x,y},{kind:'tr',x:x+w,y},{kind:'br',x:x+w,y:y+h},{kind:'bl',x,y:y+h},{kind:'rot',x:x+w/2,y:y-33/Math.max(zoom,.001)}]}
function clearLiveInk(){
 if(liveCanvas.width&&liveCanvas.height){
  liveCtx.setTransform(1,0,0,1,0,0);
  liveCtx.clearRect(0,0,liveCanvas.width,liveCanvas.height);
 }
}
function drawLiveInk(){
 liveInkFrame=0;
 clearLiveInk();
 if(!holding||tool!=='pen'||!liveCanvas.width)return;
 const d=liveCanvas.width/Math.max(1,liveCanvas.clientWidth);
 liveCtx.setTransform(d,0,0,d,0,0);
 liveCtx.save();liveCtx.translate(pan.x,pan.y);liveCtx.scale(zoom,zoom);
 const dot=holding.pressDot&&!preview?{kind:'dot',pts:[holding.pts[0]],
  radius:holding.pressDot.radius,color:holding.color,strokeStyle:holding.strokeStyle}:null;
 lineObj(preview||dot||{kind:'ink',pts:holding.pts,color:holding.color,strokeStyle:holding.strokeStyle},
  !!preview,liveCtx);
 liveCtx.restore();
}
function requestLiveInk(){
 if(!liveInkFrame)liveInkFrame=requestAnimationFrame(drawLiveInk);
}
function repaint(forceBase=false){
 // While handwriting, redraw only the live overlay; old strokes stay cached.
 if(!forceBase&&holding&&tool==='pen'&&!drag){requestLiveInk();return}
 if(liveInkFrame){cancelAnimationFrame(liveInkFrame);liveInkFrame=0}
 clearLiveInk();
 if(!canvas.width||!canvas.height)return;
 const d=canvas.width/Math.max(1,canvas.clientWidth);
 ctx.setTransform(d,0,0,d,0,0);
 ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
 // Drawing objects live in world units. The viewport alone is transformed.
 ctx.save();ctx.translate(pan.x,pan.y);ctx.scale(zoom,zoom);
 objects.forEach((o,i)=>{
  if(drag?.kind==='forced'&&i===drag.target)return;
  // Selection is indicated only by the bounding box and handles.
  // Preserve the object's own color and solid/dashed stroke style.
  lineObj(o,false);
 });

 if(drag?.kind==='forced')lineObj(drag.preview,true);
 ctx.restore();
 // Bounding boxes, selection handles and marquee use SCREEN pixels.
 // Thus their line thickness, corner grab radius, dashes and rotation handle
 // size never change with the drawing zoom.
 const screen=p=>({x:pan.x+p.x*zoom,y:pan.y+p.y*zoom});
 ctx.save();
 ctx.setTransform(d,0,0,d,0,0);
 const b=drag?.kind==='marquee'?null:bboxAll();
 if(b){
  const origin=screen(b),bw=b.w*zoom,bh=b.h*zoom;
  ctx.strokeStyle='#2988d7';ctx.lineWidth=1.2;
  ctx.setLineDash([6,4]);
  ctx.strokeRect(origin.x-7,origin.y-7,bw+14,bh+14);
  ctx.setLineDash([]);
  for(const handle of handles(b)){
   const h=screen(handle);
   ctx.beginPath();ctx.arc(h.x,h.y,7,0,Math.PI*2);
   ctx.fillStyle=handle.kind==='rot'?'#fff':'#3095d4';
   ctx.fill();ctx.strokeStyle='#1684c5';ctx.lineWidth=1.2;ctx.stroke();
  }
 }
 if(drag?.kind==='marquee'&&drag.moved){
  const a=screen(drag.start),b=screen(drag.current);
  const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(b.x-a.x),h=Math.abs(b.y-a.y);
  ctx.fillStyle='rgba(41,136,215,.10)';
  ctx.fillRect(x,y,w,h);
  ctx.lineWidth=1.5;ctx.strokeStyle='#2988d7';
  ctx.setLineDash([6,4]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);
 }
 ctx.restore();
 if(holding&&tool==='pen'&&!drag)requestLiveInk();
}
// A mark is selected only if its actual stroke touches the rectangle.
function marqueeRect(a,b){return{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}}
function segmentTouchesRect(a,b,r){
 const dx=b.x-a.x,dy=b.y-a.y,p=[-dx,dx,-dy,dy],q=[a.x-r.x,r.x+r.w-a.x,a.y-r.y,r.y+r.h-a.y];
 let t0=0,t1=1;
 for(let i=0;i<4;i++){
  if(Math.abs(p[i])<1e-10){if(q[i]<0)return false;continue}
  const t=q[i]/p[i];
  if(p[i]<0)t0=Math.max(t0,t);else t1=Math.min(t1,t);
  if(t0>t1)return false;
 }
 return true;
}
function strokeTouchesMarquee(o,r){
 const pts=o.pts||[];
 if(o.kind==='dot'&&pts.length===1){const b=bounds(o);return b.x<=r.x+r.w&&b.x+b.w>=r.x&&b.y<=r.y+r.h&&b.y+b.h>=r.y}
 if(o.kind==='image'){
  const b=bounds(o);
  return b.x<=r.x+r.w&&b.x+b.w>=r.x&&b.y<=r.y+r.h&&b.y+b.h>=r.y;
 }
 for(let i=0;i<pts.length;i++){
  if(pts[i].x>=r.x&&pts[i].x<=r.x+r.w&&pts[i].y>=r.y&&pts[i].y<=r.y+r.h)return true;
  if(i>0&&segmentTouchesRect(pts[i-1],pts[i],r))return true;
 }
 return false;
}
function hit(p){
 for(let i=objects.length-1;i>=0;i--){
  const pts=objects[i].pts||[];
  if(objects[i].kind==='image'&&imagePolygonContains(p,pts))return i;
  if(pts.length===1&&length(p,pts[0])<(objects[i].kind==='dot'&&Number.isFinite(objects[i].radius)?objects[i].radius+6/Math.max(zoom,.1):11))return i;
  for(let j=1;j<pts.length;j++)if(segdist(p,pts[j-1],pts[j])<11)return i;
 }
 return -1;
}
function hitHandle(p){const b=bboxAll();if(!b)return null;return handles(b).find(h=>length(h,p)<13/Math.max(zoom,.001))||null}
function duplicateSelected(){const arr=selected.map(i=>structuredClone(objects[i]));let start=objects.length;objects.push(...arr);selected=arr.map((_,i)=>start+i)}
function applyMove(ix,dy){selected.forEach(i=>objects[i].pts.forEach(p=>{p.x+=ix;p.y+=dy}))}
function rotateSelected(angle){const b=bboxAll(),c={x:b.x+b.w/2,y:b.y+b.h/2};let cos=Math.cos(angle),sin=Math.sin(angle);selected.forEach(i=>objects[i].pts.forEach(p=>{let x=p.x-c.x,y=p.y-c.y;p.x=c.x+x*cos-y*sin;p.y=c.y+x*sin+y*cos}))}
// Resize against the original geometry for stable Shift toggling.
function beginHandleDrag(handle,p){
 if(selected.length===1&&objects[selected[0]]?.kind==='dot'){
  const dot=objects[selected[0]],center={...dot.pts[0]};
  if(handle.kind==='rot')return null;
  return{kind:'handle',handle,start:{...p},last:{...p},
   dot:{index:selected[0],center,radius:Number.isFinite(dot.radius)?dot.radius:dotRadius(),
    startDistance:length(p,center)}};
 }
 if(handle.kind==='rot')return{kind:'handle',handle,prev:{...p},last:{...p}};
 const box=bboxAll();if(!box)return null;
 const opposite={
  x:handle.kind.includes('l')?box.x+box.w:box.x,
  y:handle.kind.includes('t')?box.y+box.h:box.y
 };
 return{
  kind:'handle',handle,start:{...p},last:{...p},opposite,
  originalCorner:{x:handle.x,y:handle.y},
  originalObjects:selected.map(i=>({
   index:i,kind:objects[i].kind,radius:objects[i].radius,
   pts:objects[i].pts.map(pt=>({...pt}))
  }))
 };
}
function stretchSelected(drag,now,keepAspect=false){
 if(!drag)return;
 if(drag.dot){
  const obj=objects[drag.dot.index];
  if(!obj)return;
  // Drag the corner outward/inward; the dot stays a perfect circle.
  // Shift is unnecessary because the dot already scales uniformly.
  obj.radius=Math.max(.35,drag.dot.radius+length(now,drag.dot.center)-drag.dot.startDistance);
  drag.last={...now};return;
 }
 if(drag.handle.kind==='rot'){
  const box=bboxAll();if(!box)return;
  const center={x:box.x+box.w/2,y:box.y+box.h/2};
  const angle=Math.atan2(now.y-center.y,now.x-center.x)-Math.atan2(drag.prev.y-center.y,drag.prev.x-center.x);
  rotateSelected(angle);drag.prev={...now};drag.last={...now};return;
 }
 const anchor=drag.opposite,corner=drag.originalCorner;
 if(!anchor||!corner)return;
 // Compensate the initial pointer/handle offset to prevent jumps.
 const requested={x:corner.x+now.x-drag.start.x,y:corner.y+now.y-drag.start.y};
 const width=corner.x-anchor.x,height=corner.y-anchor.y;
 let sx=(requested.x-anchor.x)/(width||1),sy=(requested.y-anchor.y)/(height||1);
 if(keepAspect){
  // Shift: all selected paths scale by the same factor on both axes.
  const factor=Math.abs(sx-1)>=Math.abs(sy-1)?sx:sy;
  sx=sy=Math.max(.05,factor);
 }else{
  // Default: horizontal and vertical factors are independent.
  sx=Math.max(.05,sx);sy=Math.max(.05,sy);
 }
 for(const source of drag.originalObjects){
  const obj=objects[source.index];if(!obj)continue;
  obj.pts=source.pts.map(pt=>({
   x:anchor.x+(pt.x-anchor.x)*sx,
   y:anchor.y+(pt.y-anchor.y)*sy
  }));
  // Nonuniform scaling turns circles into ellipses. Keep the full editable
  // sampled path; PDF export and object hit-testing already use these points.
  obj.kind=source.kind;
  if(source.kind==='dot'&&Number.isFinite(source.radius)){
   // Dot remains circular even with nonuniform drag.
   obj.radius=Math.max(.35,source.radius*Math.max(Math.abs(sx),Math.abs(sy)));
  }
  if(Math.abs(sx-sy)>1e-5){
   if(source.kind==='circle')obj.kind='ellipse';
   if(source.kind==='arc')obj.kind='elliptic-arc';
  }
 }
 drag.last={...now};
}
/* v1.44.34 — Eraser uses a continuous swept disk, not a single point.
 * Test every object on the swept path (including overlapping strokes), in
 * screen-equivalent units at every zoom level. A whole object is removed
 * when its painted geometry is touched.
 */
const ERASER_SCREEN_RADIUS=12;
function eraserSegmentsTouch(a,b,c,d,r){
 const abx=b.x-a.x,aby=b.y-a.y,cdx=d.x-c.x,cdy=d.y-c.y;
 const cross=(x,y,u,v)=>x*v-y*u;
 const den=cross(abx,aby,cdx,cdy);
 if(Math.abs(den)>1e-10){
  const acx=c.x-a.x,acy=c.y-a.y;
  const t=cross(acx,acy,cdx,cdy)/den,u=cross(acx,acy,abx,aby)/den;
  if(t>=0&&t<=1&&u>=0&&u<=1)return true;
 }
 return Math.min(segdist(a,c,d),segdist(b,c,d),segdist(c,a,b),segdist(d,a,b))<=r;
}
function eraserTouchesObject(o,a,b,r){
 const pts=o.pts||[];
 if(!pts.length)return false;
 const padding=r+(o.kind==='dot'?0:inkWidth/2);
 const box=bounds(o);
 if(Math.max(a.x,b.x)+padding<box.x||Math.min(a.x,b.x)-padding>box.x+box.w||
    Math.max(a.y,b.y)+padding<box.y||Math.min(a.y,b.y)-padding>box.y+box.h)return false;
 if(o.kind==='image'){
  if(imagePolygonContains(a,pts)||imagePolygonContains(b,pts))return true;
  for(let i=0;i<pts.length;i++)
   if(eraserSegmentsTouch(a,b,pts[i],pts[(i+1)%pts.length],r))return true;
  return false;
 }
 if(pts.length===1){
  const radius=o.kind==='dot'&&Number.isFinite(o.radius)?Math.max(.5,o.radius):Math.max(inkWidth/2,2.4);
  return segdist(pts[0],a,b)<=r+radius;
 }
 for(let i=1;i<pts.length;i++)
  if(eraserSegmentsTouch(a,b,pts[i-1],pts[i],padding))return true;
 return false;
}
function eraser(a,b=a){
 const radius=ERASER_SCREEN_RADIUS/Math.max(zoom,.001);
 let removed=false;
 for(let i=objects.length-1;i>=0;i--){
  if(!eraserTouchesObject(objects[i],a,b,radius))continue;
  objects.splice(i,1);
  if(i===latestInkIndex)latestInkIndex=-1;
  else if(i<latestInkIndex)latestInkIndex--;
  removed=true;
 }
 if(removed){selected=[];saveBoard();repaint()}
}
function erasePointerPath(e){
 if(!drag||drag.kind!=='erase')return;
 const samples=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
 const events=samples.length?[...samples,e]:[e];
 for(const ev of events){
  if(!Number.isFinite(ev.clientX)||!Number.isFinite(ev.clientY))continue;
  const next=point(ev);
  eraser(drag.last||next,next);
  drag.last=next;
 }
}
function clearPending(){clearTimeout(holdTimer);holdTimer=null}
// During the held-press preview, one geometrical control point follows the cursor.
// The fixed geometry is captured when the 650 ms recognition fires; only release commits it.
let shapeLock=null;
function nearestVertex(v,p){let index=0,best=Infinity;v.forEach((q,i)=>{const d=length(q,p);if(d<best){best=d;index=i}});return index}
function makeShapeLock(shape,p){
 const base=structuredClone(shape);
 if(shape.kind==='line'){
  return{kind:'line',A:{...shape.pts[0]},cursor:{...p}};
 }
 if(shape.kind==='rectangle'){
  const corners=shape.pts.slice(0,4);
  const i=nearestVertex(corners,p);
  // Order A-B-C-D so D is the corner under the mouse; B stays fixed.
  const oriented=[corners[(i+1)%4],corners[(i+2)%4],corners[(i+3)%4],corners[i]].map(q=>({...q}));
  const a=oriented[0],b=oriented[1];
  return{kind:'rectangle',A:a,B:b,orientation:Math.abs(a.x-b.x)<Math.abs(a.y-b.y)?'vertical':'horizontal',cursor:{...p}};
 }
 if(shape.kind==='triangle'){
  const vertices=shape.pts.slice(0,3);
  const i=nearestVertex(vertices,p);
  return{kind:'triangle',A:{...vertices[(i+1)%3]},B:{...vertices[(i+2)%3]},cursor:{...p}};
 }
 if(shape.kind==='circle'){
  const b=bounds(shape),center={x:b.x+b.w/2,y:b.y+b.h/2};
  return{kind:'circle',center,cursor:{...p}};
 }
 if(shape.kind==='arc'){
  const pts=shape.pts;
  const A={...pts[0]},mid={...pts[Math.floor(pts.length/2)]};
  const circle=circumcircle(A,mid,pts[pts.length-1]);
  const sweep=circle?circleSweep(pts,circle).total:Math.PI;
  return{kind:'arc',A,mid,turn:sweep<0?-1:1,base, cursor:{...p}};
 }
 return null;
}
function lockedShape(lock,p){
 const P={...p};
 if(lock.kind==='line')return{kind:'line',pts:[{...lock.A},P]};
 if(lock.kind==='triangle')return{kind:'triangle',pts:[{...lock.A},{...lock.B},P,{...lock.A}]};
 if(lock.kind==='rectangle'){
  const B={...lock.B},A=lock.orientation==='vertical'?
   {x:B.x,y:P.y}:{x:P.x,y:B.y};
  const C=lock.orientation==='vertical'?
   {x:P.x,y:B.y}:{x:B.x,y:P.y};
  return{kind:'rectangle',pts:[A,B,C,P,{...A}]};
 }
 if(lock.kind==='circle'){
  const r=Math.max(8,length(lock.center,P));
  return{kind:'circle',pts:circlePoints({x:lock.center.x-r,y:lock.center.y-r,w:2*r,h:2*r})};
 }
 if(lock.kind==='arc'){
  // A, an original guide point, and the moving endpoint lie on one true circle.
  // Re-fitting the circle gives an arc ending exactly at P, never a Bezier approximation.
  const fit=circumcircle(lock.A,lock.mid,P);
  if(!fit||!Number.isFinite(fit.r)||fit.r<4||fit.r>100000)
   return lock.base;
  const start=Math.atan2(lock.A.y-fit.y,lock.A.x-fit.x);
  const end=Math.atan2(P.y-fit.y,P.x-fit.x);
  const twoPi=2*Math.PI;
  let sweep=lock.turn>0?((end-start)%twoPi+twoPi)%twoPi:
   -(((start-end)%twoPi+twoPi)%twoPi);
  if(Math.abs(sweep)>Math.PI*1.99)sweep=Math.sign(sweep)*Math.PI*1.99;
  if(Math.abs(sweep)<.01)return lock.base;
  const n=Math.max(24,Math.ceil(Math.abs(sweep)*26));
  const pts=Array.from({length:n+1},(_,i)=>{
   const angle=start+sweep*i/n;
   return{x:fit.x+fit.r*Math.cos(angle),y:fit.y+fit.r*Math.sin(angle)};
  });
  return{kind:'arc',pts};
 }
 return lock.base;
}
function armHold(){
 clearPending();
 if(!holding||preview)return;
 holdTimer=setTimeout(()=>{
  holdTimer=null;
  if(!holding||preview)return;
  const recognized=recognizer(holding.pts);
  if(!recognized)return;
  const mouse=holding.pts[holding.pts.length-1];
  shapeLock=makeShapeLock(recognized,mouse);
  preview={...(shapeLock?lockedShape(shapeLock,mouse):recognized),color:holding.color,strokeStyle:holding.strokeStyle};
  repaint();
 },650);
}
function previewResize(p){
 if(!preview||!holding||!shapeLock)return;
 shapeLock.cursor={...p};
 preview={...lockedShape(shapeLock,p),color:holding.color,strokeStyle:holding.strokeStyle};
 holding.pts[holding.pts.length-1]={...p};
}
function eligibleInkIndex(p){
 const touching=hit(p);
 if(touching>=0&&objects[touching]?.kind==='ink')return touching;
 if(latestInkIndex>=0&&objects[latestInkIndex]?.kind==='ink')return latestInkIndex;
 return -1;
}
function armRightForce(down){
 cancelRightForce();
 rightForceTimer=setTimeout(()=>{
  rightForceTimer=null;
  if(drag!==down||down.kind!=='right-pending')return;
  const ink=objects[down.target];
  if(!ink||ink.kind!=='ink')return;
  const candidate=nearestShape(ink.pts);
  if(!candidate)return;
  const endpoint=candidate.pts[candidate.pts.length-1];
  // Start exactly at the best-fit geometry; moving the pointer afterwards
  // edits the control point relative to the right-press starting position.
  const lock=makeShapeLock(candidate,endpoint);
  drag={kind:'forced',target:down.target,preview:{...candidate,color:ink.color,strokeStyle:ink.strokeStyle},
   lock,origin:{...down.startWorld},
   endpoint:{...endpoint},pointerId:down.pointerId};
  repaint();
 },RIGHT_FORCE_MS);
}
function appendHandwritingSamples(e){
 if(!holding||!e)return;
 const samples=typeof e.getCoalescedEvents==='function'?e.getCoalescedEvents():[];
 const events=samples.length?samples:[e];
 for(const ev of events){
  if(!Number.isFinite(ev.clientX)||!Number.isFinite(ev.clientY))continue;
  const p=point(ev),last=holding.pts.at(-1);
  if(!last||length(last,p)*zoom<INK_SAMPLE_SCREEN_PX)continue;
  if(holding.pressDot){
   if(length(holding.pts[0],p)*zoom<=PRESS_DOT_MOVE_PX)continue;
   holding.pressDot=null;
  }
  if(preview){previewResize(p);continue}
  holding.pts.push(p);
 }
}
function finish(e,cancel=false){
 if(!cancel&&holding&&!preview&&e)appendHandwritingSamples(e);
 cancelRightForce();cancelLongDot();
 if(!drag&&!holding)return;
 if(drag){
  if(drag.kind==='right-pending'||drag.kind==='dot-pending'){
   const pending=drag;drag=null;
   if(!cancel&&pending.kind==='dot-pending'&&pending.ready)makeDot(pending.startWorld,pending.brush);
   else repaint();
   return;
  }
  if(drag.kind==='forced'){
   if(!cancel&&objects[drag.target]){
    // On release, the chosen best-fit geometry replaces the same saved stroke.
    objects[drag.target]={...drag.preview,color:objects[drag.target].color||'#111111',strokeStyle:objects[drag.target].strokeStyle||'solid'};
    latestInkIndex=-1;
    saveBoard();
   }
   drag=null;repaint();return;
  }
  if(drag.kind==='right-move'){
    const changed=!!drag.moved;
    drag=null;
    if(changed)saveBoard();
    repaint();return;
   }
   if(drag.kind==='marquee'){
   if(cancel||!drag.moved)selected=drag.base.slice();
   drag=null;repaint();return;
  }
  drag=null;saveBoard();
 }else if(holding){
  clearPending();
  if(!cancel&&preview&&e&&shapeLock)previewResize(point(e));
  if(!cancel&&holding.pts.length){
   // A tap creates a small fixed-size dot. Only selecting + resizing grows it.
   // Movement beyond tolerance becomes ordinary handwriting.
   const item=preview||(holding.pressDot?
    {kind:'dot',pts:[{...holding.pts[0]}],radius:holding.pressDot.radius}:
    holding.longDotReady?
    {kind:'dot',pts:[{...holding.pts[0]}]}:
    holding.pts.length>1&&holding.pts.slice(1).reduce((sum,p,i)=>sum+length(holding.pts[i],p),0)>=1.8/Math.max(zoom,.1)?
    {kind:'ink',pts:holding.pts}:null);
   if(item){
    objects.push({...item,color:holding.color,strokeStyle:holding.strokeStyle});
    latestInkIndex=item.kind==='ink'?objects.length-1:-1;
    saveBoard();
   }
  }
  holding=null;preview=null;shapeLock=null;
 }
 area.classList.remove('pan');repaint();
}
/* v1.44.13 — Fare tekeri: imleç merkezli çözüm tahtası yakınlaştırma.
 * Zoom operates on the canvas coordinate transform, not on saved strokes.
 * The same transform is inverted by point() for drawing/select/erase.
 */
const zoomHud=document.createElement('div');
zoomHud.className='check-zoom-hud';
zoomHud.setAttribute('aria-label','Çözüm alanı ölçeği');
zoomHud.style.cssText='display:flex;align-items:center;gap:5px;padding:3px 5px;margin-left:auto;background:#fff;border:1px solid #dfe8df;border-radius:9px;white-space:nowrap;font:600 12px system-ui;user-select:none;flex:0 0 auto;';
const zoomValue=document.createElement('span');
zoomValue.style.cssText='min-width:42px;text-align:right;color:#385341;font-variant-numeric:tabular-nums';
const zoomReset=document.createElement('button');
zoomReset.type='button';
zoomReset.textContent='↺';
zoomReset.title='Ölçeği %100 yap';
zoomReset.setAttribute('aria-label','Çözüm alanını yüzde yüze döndür');
zoomReset.style.cssText='border:1px solid #cfddd1;border-radius:6px;background:#fff;color:#355741;padding:2px 6px;cursor:pointer;font:700 13px system-ui;';
const zoomOut=document.createElement('button');
const zoomIn=document.createElement('button');
for(const [button,symbol,label] of [[zoomOut,'−','Uzaklaştır'],[zoomIn,'+','Yakınlaştır']]){
 button.type='button';button.textContent=symbol;button.title=label;
 button.setAttribute('aria-label',label);
 button.style.cssText='border:1px solid #cfddd1;border-radius:6px;background:#fff;color:#355741;padding:2px 7px;cursor:pointer;font:700 14px system-ui;';
}
const zoomFit=document.createElement('button');
zoomFit.type='button';
zoomFit.textContent='Tümünü göster';
zoomFit.title='Bütün çizim ve resimleri ekrana sığdır';
zoomFit.setAttribute('aria-label','Tüm çizimleri ve resimleri göster');
zoomFit.style.cssText='border:1px solid #cfddd1;border-radius:6px;background:#fff;color:#355741;padding:3px 8px;cursor:pointer;font:600 12px system-ui;white-space:nowrap;';
zoomHud.append(zoomOut,zoomValue,zoomIn,zoomReset,zoomFit);
const boardToolbar=document.querySelector('.boardpanel .boardbar');
if(boardToolbar)boardToolbar.appendChild(zoomHud);
else area.parentNode.insertBefore(zoomHud,area);
function updateZoomUI(){zoomValue.textContent=Math.round(zoom*100)+'%'}
function applyZoom(nextZoom,screenPoint){
 const next=Math.max(.001,Math.min(4,Math.round(nextZoom*10000)/10000));
 if(Math.abs(next-zoom)<.00001)return;
 const worldX=(screenPoint.x-pan.x)/zoom,worldY=(screenPoint.y-pan.y)/zoom;
 pan.x=screenPoint.x-worldX*next;
 pan.y=screenPoint.y-worldY*next;
 zoom=next;
 updateZoomUI();saveBoard();repaint();
}
// Capture the wheel on the board, including canvas descendants. The question
// windows are separate floating overlays and retain their own normal scrolling.
area.addEventListener('wheel',event=>{
 if(event.target.closest('.check-zoom-hud'))return;
 if(drag||holding)return;
 event.preventDefault();
 const local=eventScreen(event);
 const pixels=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?Math.max(1,area.clientHeight):1);
 // Some trackpads send fractional movement: use a minimum visible step.
 const change=Math.exp(-pixels*.0018);
 const next=zoom*change;
 applyZoom(next,{x:local.x,y:local.y});
},{passive:false,capture:true});
const viewCenter=()=>({x:area.clientWidth/2,y:area.clientHeight/2});
zoomOut.addEventListener('click',()=>applyZoom(zoom/1.2,viewCenter()));
zoomIn.addEventListener('click',()=>applyZoom(zoom*1.2,viewCenter()));
zoomReset.addEventListener('click',()=>applyZoom(1,viewCenter()));
zoomFit.addEventListener('click',()=>{
 // Include the entire geometric extent of every saved stroke, shape and image.
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const object of objects){
  for(const p of object.pts||[]){
   if(!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
   const rad=object.kind==='dot'&&Number.isFinite(object.radius)?Math.max(1,object.radius):0;
   minX=Math.min(minX,p.x-rad);maxX=Math.max(maxX,p.x+rad);
   minY=Math.min(minY,p.y-rad);maxY=Math.max(maxY,p.y+rad);
  }
 }
 if(!Number.isFinite(minX)){
  zoom=1;pan={x:0,y:0};updateZoomUI();saveBoard();repaint();return;
 }
 const margin=42;
 const availableW=Math.max(1,area.clientWidth-2*margin);
 const availableH=Math.max(1,area.clientHeight-2*margin);
 // No hard minimum here: even a very large drawing must fit completely.
 zoom=Math.min(4,availableW/Math.max(1,maxX-minX),availableH/Math.max(1,maxY-minY));
 const centerX=(minX+maxX)/2,centerY=(minY+maxY)/2;
 pan.x=area.clientWidth/2-centerX*zoom;
 pan.y=area.clientHeight/2-centerY*zoom;
 updateZoomUI();saveBoard();repaint();
});
updateZoomUI();

/* v1.44.30 — Persistent eraser cursor.
 * The native 'cell' pointer can disappear while the captured pointer is
 * actively erasing. A non-interactive DOM ring stays visible during dragging.
 */
const eraserCursor=document.createElement('div');
eraserCursor.setAttribute('aria-hidden','true');
eraserCursor.className='check-eraser-cursor';
eraserCursor.style.cssText='position:absolute;left:0;top:0;width:24px;height:24px;box-sizing:border-box;border:2px solid #d84a40;border-radius:50%;background:#fff7;box-shadow:0 0 0 1px #fff,0 1px 5px #0004;pointer-events:none;z-index:12;display:none;transform:translate(-50%,-50%);will-change:transform;';
area.appendChild(eraserCursor);
let eraserPointerInside=false,eraserPointerPosition=null;
function updateEraserCursor(e){
 if(tool!=='eraser'){eraserCursor.style.display='none';return}
 if(e){
  const r=area.getBoundingClientRect();
  eraserPointerPosition={x:e.clientX-r.left,y:e.clientY-r.top};
  eraserPointerInside=eraserPointerPosition.x>=0&&eraserPointerPosition.y>=0&&
   eraserPointerPosition.x<=r.width&&eraserPointerPosition.y<=r.height;
 }
 const visible=(eraserPointerInside||drag?.kind==='erase')&&eraserPointerPosition;
 eraserCursor.style.display=visible?'block':'none';
 // The custom ring replaces the native cursor only while actually visible.
 area.style.cursor=visible?'none':'';
 if(visible)eraserCursor.style.transform='translate('+eraserPointerPosition.x+'px,'+eraserPointerPosition.y+'px) translate(-50%,-50%)';
}
area.addEventListener('pointerenter',e=>{if(tool==='eraser')updateEraserCursor(e)});
area.addEventListener('pointerleave',()=>{eraserPointerInside=false;updateEraserCursor()});

area.addEventListener('contextmenu',e=>e.preventDefault());
area.addEventListener('pointerdown',e=>{
 if(boardLoading){e.preventDefault();return}
 if(e.button!==0&&e.button!==2)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);
 activePointers.set(e.pointerId,eventScreen(e));let p=point(e);
 if(tool==='eraser')updateEraserCursor(e);
 if(e.button===2){
  // v1.44.38: Right drag moves objects; stationary hold recognizes ink;
  // the active pen/select/eraser tool is never switched.
  const target=hit(p);
  if(target>=0&&!holding){
   if(objects[target]?.kind==='ink'){
    // A stationary hold recognizes this freehand stroke after 700 ms.
    drag={kind:'right-pending',target,startScreen:eventScreen(e),
     startWorld:{...p},pointerId:e.pointerId};
    armRightForce(drag);
   }else{
    drag={kind:'right-move',target,prev:{...p},pointerId:e.pointerId};
   }
   repaint();
  }else if(tool==='pen'){
   drag={kind:'dot-pending',startScreen:eventScreen(e),
    startWorld:{...p},brush:brushSnapshot(),ready:false};
   armLongDot(drag);
  }else{
   drag={kind:'pan',last:eventScreen(e)};
   area.classList.add('pan');
  }
  return;
 }
 if(tool==='eraser'){eraser(p);drag={kind:'erase',last:p};return}
 // Selecting and transforming existing ink is only possible in explicit selection mode.
 // Pen mode NEVER hit-tests strokes, so handwriting may overlap earlier strokes.
 if(tool==='select'){
  const h=hitHandle(p);if(h){drag=beginHandleDrag(h,p);return}
  const found=hit(p);
  if(found>=0){
   if(e.shiftKey){selected=selected.includes(found)?selected.filter(i=>i!==found):[...selected,found];drag=null;repaint();return}
   if(!selected.includes(found))selected=[found];if(e.altKey)duplicateSelected();drag={kind:'move',prev:p};repaint();return
  }
  // Drag from empty space to select multiple strokes; Shift adds to old selection.
  drag={kind:'marquee',start:p,current:p,base:e.shiftKey?selected.slice():[],moved:false};
  selected=drag.base.slice();repaint();return;
 }
 // Pen mode starts a new stroke even directly on top of an existing one.
 selected=[];holding={pts:[p],...brushSnapshot(),longDotReady:false};preview=null;shapeLock=null;drag=null;
 // A quick click/tap creates one small dot regardless of press duration.
 // Pen strokes can still start on top of existing marks.
 holding.pressDot={startScreen:eventScreen(e),radius:dotRadius()};
 repaint();
});
area.addEventListener('pointermove',e=>{
 let cur=eventScreen(e);if(activePointers.has(e.pointerId))activePointers.set(e.pointerId,cur);
 if(tool==='eraser')updateEraserCursor(e);
 if(!canvas.hasPointerCapture(e.pointerId))return;
 const p=point(e);
 if(drag?.kind==='right-pending'||drag?.kind==='dot-pending'){
  if(length(cur,drag.startScreen)>RIGHT_MOVE_TOLERANCE){
   cancelRightForce();cancelLongDot();
   if(drag.kind==='right-pending'){
    // Movement before recognition switches to object drag, not canvas pan.
    const pending=drag;
    drag={kind:'right-move',target:pending.target,prev:{...pending.startWorld},pointerId:pending.pointerId};
    const obj=objects[drag.target];
    if(obj){
     const dx=p.x-drag.prev.x,dy=p.y-drag.prev.y;
     if(dx||dy){for(const pt of obj.pts||[]){pt.x+=dx;pt.y+=dy}drag.moved=true}
     drag.prev={...p};
    }
    repaint();
   }else{
    const start=drag.startScreen;
    drag={kind:'pan',last:start};
    area.classList.add('pan');
    pan.x+=cur.x-start.x;pan.y+=cur.y-start.y;
    drag.last=cur;repaint();
   }
  }
  return;
 }
 if(drag?.kind==='forced'){
  const p=point(e),origin=drag.origin,endpoint=drag.endpoint;
  const control={x:endpoint.x+p.x-origin.x,y:endpoint.y+p.y-origin.y};
  drag.preview=drag.lock?{...lockedShape(drag.lock,control),color:objects[drag.target]?.color,strokeStyle:objects[drag.target]?.strokeStyle}:drag.preview;
  repaint();return;
 }
 if(drag?.kind==='right-move'){
  const obj=objects[drag.target];
  if(obj){
   const dx=p.x-drag.prev.x,dy=p.y-drag.prev.y;
   if(dx||dy){for(const pt of obj.pts||[]){pt.x+=dx;pt.y+=dy}drag.moved=true}
   drag.prev={...p};repaint();
  }
  return;
 }
 if(drag?.kind==='pan'){pan.x+=cur.x-drag.last.x;pan.y+=cur.y-drag.last.y;drag.last=cur;repaint();return}
 if(drag?.kind==='erase'){erasePointerPath(e);return}
 if(drag?.kind==='marquee'){
  drag.current=p;
  if(length(drag.start,p)>4)drag.moved=true;
  if(drag.moved){
   const r=marqueeRect(drag.start,p),hits=[];
   objects.forEach((o,i)=>{if(strokeTouchesMarquee(o,r))hits.push(i)});
   selected=[...new Set([...drag.base,...hits])];
  }
  repaint();return;
 }
 if(drag?.kind==='move'){let dx=p.x-drag.prev.x,dy=p.y-drag.prev.y;applyMove(dx,dy);drag.prev=p;repaint();return}
 if(drag?.kind==='handle'){stretchSelected(drag,p,e.shiftKey);repaint();return}
 if(!holding)return;
 appendHandwritingSamples(e);
 if(holding.startScreen&&length(cur,holding.startScreen)>LONG_DOT_TOLERANCE){
  cancelLongDot();holding.longDotReady=false;holding.startScreen=null;
 }
 if(preview){previewResize(p);repaint();return}
 if(holding.pts.length>1&&!holding.pressDot)armHold();
 repaint();
});
area.addEventListener('pointerup',e=>{activePointers.delete(e.pointerId);if(drag?.kind==='erase')erasePointerPath(e);finish(e);if(tool==='eraser')updateEraserCursor(e)});
area.addEventListener('pointercancel',e=>{activePointers.delete(e.pointerId);finish(e,true);eraserPointerInside=false;updateEraserCursor()});
area.addEventListener('lostpointercapture',e=>{if(drag||holding)finish(e,true);if(tool==='eraser')updateEraserCursor(e)});
$('pen').onclick=()=>setTool('pen');
$('selectTool').onclick=()=>setTool('select');
$('eraser').onclick=()=>setTool('eraser');
function setTool(v){
 if(!['pen','select','eraser'].includes(v))return;
 if(drag||holding)finish(null,true);
 tool=v;selected=[];
 for(const [id,kind] of [['pen','pen'],['selectTool','select'],['eraser','eraser']]){
  const on=v===kind;$(id).classList.toggle('on',on);$(id).setAttribute('aria-pressed',String(on));
 }
 area.classList.toggle('eraser',v==='eraser');
 area.classList.toggle('pen',v==='pen');
 area.classList.toggle('select',v==='select');
 updateEraserCursor();
 repaint();
}
$('clear').onclick=()=>{clearPending();cancelRightForce();cancelLongDot();latestInkIndex=-1;objects=[];selected=[];holding=null;preview=null;shapeLock=null;drag=null;pan={x:0,y:0};zoom=1;updateZoomUI();saveBoard();repaint()};
// Shift continues to control uniform resizing of selected objects.
document.addEventListener('keydown',e=>{
 if(e.key==='Shift'&&drag?.kind==='handle'&&drag.handle.kind!=='rot'){
  stretchSelected(drag,drag.last||drag.start,true);repaint();
 }
});
document.addEventListener('keyup',e=>{
 if(e.key==='Shift'&&drag?.kind==='handle'&&drag.handle.kind!=='rot'){
  stretchSelected(drag,drag.last||drag.start,false);repaint();
 }
});
document.addEventListener('keydown',e=>{
 const editing=['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
 if(!editing&&(e.ctrlKey||e.metaKey)&&!e.altKey&&e.key.toLowerCase()==='z'){
  e.preventDefault();undoBoard();return;
 }
 if(editing)return;
 if((e.key==='Delete'||e.key==='Backspace')&&selected.length){objects=objects.filter((_,i)=>!selected.includes(i));selected=[];saveBoard();repaint()}else if(e.key==='Escape'){e.preventDefault();setTool(tool==='pen'?'select':'pen')}else if(e.key==='ArrowRight'){open(current+1)}else if(e.key==='ArrowLeft'){open(current-1)}});
new ResizeObserver(resize).observe(area);
open(current);
})();