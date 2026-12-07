/* Check Liste v1.44.24 — All floating lesson panels default to the top-right edge of the solution board. */
(function(){
'use strict';
const app=document.querySelector('.app'),main=document.querySelector('.main');
const card=main?.querySelector('.card'),area=document.getElementById('boardArea'),left=document.querySelector('.left');
if(!app||!main||!card||!area||!left||document.body.classList.contains('floating-questions-mode'))return;
const desktop=()=>matchMedia('(min-width:901px)').matches;
const lessonId=new URLSearchParams(location.search).get('set')||window.CHECKLIST_PACK?.id||'default';
// New layout generation: retire stale saved vertical positions from v1.
// New arrangement generation: old saved offsets must not force a second row.
// v4 deliberately retires independent positions: German and Turkish form one attached pair.
// New initial placement: reset previous left-aligned stored window positions once.
const store='check-liste-floating-v6:'+lessonId;
let saved={};try{saved=JSON.parse(localStorage.getItem(store)||'{}')||{}}catch(_){}
const css=[
'body.floating-questions-mode{background:#fff}',
'@media(min-width:901px){',
'body.floating-questions-mode .app{position:relative!important;display:grid!important;grid-template-columns:120px minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;height:100dvh!important;min-height:0!important;overflow:hidden!important}',
'body.floating-questions-mode .left{grid-column:1!important;grid-row:1!important;min-width:0!important;overflow-y:auto!important}',
'body.floating-questions-mode .boardpanel{grid-column:2!important;grid-row:1!important;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;border-left:none!important}',
'body.floating-questions-mode .board-area{flex:1 1 0!important;min-height:0!important}',
'body.floating-questions-mode .main{position:absolute!important;z-index:15!important;left:var(--fl-left,120px)!important;top:var(--fl-top,85px)!important;width:var(--fl-width,calc(100% - 120px))!important;height:var(--fl-height,calc(100% - 85px))!important;min-width:0!important;min-height:0!important;overflow:visible!important;margin:0!important;padding:0!important;pointer-events:none!important;background:transparent!important}',
'body.floating-questions-mode .main>.card{display:block!important;position:static!important;margin:0!important;padding:0!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;pointer-events:none!important}',
'body.floating-questions-mode .question-id{position:absolute!important;top:9px!important;left:14px!important;z-index:20!important;margin:0!important;max-width:min(23%,190px)!important;min-width:100px!important;overflow-wrap:anywhere;pointer-events:auto!important;font-size:12px!important}',
'body.floating-questions-mode .floating-question{position:absolute;z-index:21;width:min(300px,calc(100% - 24px));min-width:130px;max-width:calc(100% - 16px);display:flex;flex-direction:column;overflow:visible;border:1px solid #e8db9c;border-radius:9px;background:#fffde9;box-shadow:0 5px 13px #8d7e3520;pointer-events:auto!important;cursor:pointer}',
'body.floating-questions-mode .floating-question[hidden]{display:none!important}',
'body.floating-questions-mode .floating-question-bar{display:flex;align-items:center;justify-content:flex-start;min-height:23px;padding:3px 8px;gap:4px;background:#fff9ce;border-bottom:1px solid #eee3af;cursor:grab;user-select:none;touch-action:none}',
'body.floating-questions-mode .floating-question.dragging .floating-question-bar{cursor:grabbing}',
'body.floating-questions-mode .floating-question-bar:focus-visible{outline:2px solid #5c9972;outline-offset:-2px}',
'body.floating-questions-mode .floating-question-label{font:700 11px/1.3 system-ui,sans-serif;color:#645a34;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
'body.floating-questions-mode .floating-question-toggle{display:none!important}',
'body.floating-questions-mode .floating-question-body{overflow:visible!important;max-height:none!important;min-height:0;flex:0 0 auto}',
'body.floating-questions-mode .floating-question.minimized .floating-question-body{display:none!important}',
'body.floating-questions-mode .floating-question.minimized .floating-question-bar{border-bottom:0}',
'body.floating-questions-mode .floating-question .question-language-card{border:0!important;box-shadow:none!important;border-radius:0!important;background:#fffde9!important;padding:9px 11px!important;font-size:var(--question-font,17px)!important;line-height:1.48!important;max-height:none!important;margin:0!important;white-space:pre-wrap;overflow-wrap:anywhere}',
'body.floating-questions-mode .floating-question .question-language-card .katex{font-size:1em}',
'body.floating-questions-mode .floating-solution-content{padding:10px 12px!important;background:#fffde9!important;font-size:var(--question-font,16px)!important;line-height:1.55;white-space:normal;overflow:visible!important}',
'body.floating-questions-mode .floating-solution-content .solution-piece{font-size:inherit!important;line-height:inherit!important;color:#4d452b!important;margin:0 0 8px;white-space:pre-wrap;overflow-wrap:anywhere}',
'body.floating-questions-mode .floating-solution-content .solution-piece.solution-conclusion{font-weight:750;color:#5e612e!important}',
'body.floating-questions-mode .floating-question .question-image-card{padding:8px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#fffde9!important}',
'body.floating-questions-mode .floating-question:not(.minimized) .floating-question-body{height:auto!important;max-height:none!important}',
'body.floating-questions-mode .floating-question #figure.source{max-height:36vh!important}',
'body.floating-questions-mode .main .answer-inline{position:absolute!important;left:14px!important;bottom:79px!important;z-index:20!important;padding:0!important;margin:0!important;pointer-events:auto!important}',
'body.floating-questions-mode .main .actions{position:absolute!important;bottom:14px!important;left:14px!important;z-index:20!important;max-width:calc(100% - 28px)!important;width:360px!important;display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:8px!important;border:1px solid #e1e9e1;border-radius:11px;padding:8px!important;margin:0!important;background:#fffc;backdrop-filter:blur(4px);pointer-events:auto!important}',
'body.floating-questions-mode .main .actions .navbtn{padding:7px 10px!important}',
'body.floating-questions-mode .main #calculatorNote:not([hidden]){position:absolute;z-index:22;left:14px;bottom:148px;background:#fff;border-radius:9px;padding:8px;max-width:min(360px,90%)}',
'}',
'@media(max-width:900px){',
'body.floating-questions-mode .app{display:flex;flex-direction:column;height:auto!important;min-height:100dvh}',
'body.floating-questions-mode .main{position:static!important;padding:12px!important;overflow:visible!important}',
'body.floating-questions-mode .main>.card{display:flex!important;flex-direction:column!important;gap:9px!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;background:transparent!important}',
'body.floating-questions-mode .floating-question{position:relative!important;left:auto!important;top:auto!important;width:100%!important;min-width:0!important;max-width:none!important;background:#fffde9;border:1px solid #e8db9c;border-radius:9px;box-shadow:0 4px 13px #8d7e351a;overflow:hidden}',
'body.floating-questions-mode .floating-question[hidden]{display:none!important}',
'body.floating-questions-mode .floating-question-bar{display:flex;justify-content:flex-start;align-items:center;min-height:24px;padding:4px 8px;background:#fff9ce;gap:4px}',
'body.floating-questions-mode .floating-question-label{font:700 12px system-ui;color:#645a34}',
'body.floating-questions-mode .floating-question-toggle{padding:4px 10px;background:#fff;border:1px solid #d2e0d4;border-radius:7px}',
'body.floating-questions-mode .floating-question.minimized .floating-question-body{display:none!important}',
'body.floating-questions-mode .floating-question .question-language-card{border:0!important;box-shadow:none!important;background:#fffde9!important;font-size:var(--question-font,17px)!important;line-height:1.5!important;padding:12px!important}',
'body.floating-questions-mode .floating-solution-content{padding:10px 12px!important;background:#fffde9!important;font-size:var(--question-font,16px)!important;overflow:visible!important}',
'body.floating-questions-mode .floating-question .question-image-card{border:0!important;box-shadow:none!important}',
'body.floating-questions-mode .main .actions{margin-top:5px!important}',
'body.floating-questions-mode .boardpanel{height:75vh;min-height:440px}',
'}'
].join('\n');
const style=document.createElement('style');style.id='checkliste-floating-css';style.textContent=css;document.head.appendChild(style);
const panels={};let z=25,queued=0;
const persist=()=>{try{localStorage.setItem(store,JSON.stringify(saved))}catch(_){}};
const clamp=(value,min,max)=>Math.min(Math.max(value,min),Math.max(min,max));
const stateFor=key=>saved[key]&&typeof saved[key]==='object'?saved[key]:{};
function panelFor(id,label,key){
 const content=document.getElementById(id);if(!content)return null;
 const wrap=document.createElement('section');wrap.className='floating-question';wrap.dataset.floatKey=key;wrap.setAttribute('aria-label',label);
 const bar=document.createElement('div');bar.className='floating-question-bar';bar.tabIndex=0;bar.setAttribute('aria-label',label+' — sürükleyerek taşı');
 const name=document.createElement('span');name.className='floating-question-label';name.textContent=label;
 const body=document.createElement('div');body.className='floating-question-body';
 content.parentNode.insertBefore(wrap,content);body.append(content);bar.append(name);wrap.append(bar,body);
 const pref=stateFor(key),panel={wrap,bar,body,key,moved:Number.isFinite(pref.x)&&Number.isFinite(pref.y)};
 wrap.classList.toggle('minimized',pref.minimized!==false);
 wrap.tabIndex=0;
 wrap.setAttribute('role','button');
 const refresh=()=>{
  const minimized=wrap.classList.contains('minimized');
  wrap.setAttribute('aria-expanded',String(!minimized));
  wrap.setAttribute('aria-label',label+(minimized?' — açmak için tıkla':' — küçültmek için tıkla'));
  wrap.title=minimized?'Açmak için tıkla':'Küçültmek için tıkla';
 };
 const toggle=()=>{
  if(key==='solution'&&wrap.classList.contains('minimized')&&
      typeof window.openChecklistSolution==='function'){
   window.openChecklistSolution();
   return;
  }
  wrap.classList.toggle('minimized');
  wrap.style.removeProperty('--question-font');
  saved[key]={...stateFor(key),minimized:wrap.classList.contains('minimized')};
  refresh();persist();queue();
 };
 panel.refresh=refresh;
 refresh();
 let suppressClickUntil=0;
 wrap.addEventListener('click',e=>{
  if(performance.now()<suppressClickUntil)return;
  // The full card is the expand/collapse target; dragging is handled separately.
  toggle();
 });
 wrap.addEventListener('keydown',e=>{
  if(e.target!==wrap)return;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}
 });
 wrap.addEventListener('pointerdown',()=>{wrap.style.zIndex=String(++z)},{passive:true});
 let drag=null;
 const move=(x,y)=>{
  if(key==='german'||key==='turkish'){
   const first=panels.german?.wrap;
   const offset=key==='turkish'&&first?first.offsetWidth+3:0;
   const groupWidth=(panels.german?.wrap.offsetWidth||0)+(panels.turkish?.wrap.offsetWidth||0)+3;
   const anchorX=clamp(x-offset,8,Math.max(8,main.clientWidth-groupWidth-8));
   const anchorY=clamp(y,8,Math.max(8,main.clientHeight-Math.max(panels.german?.wrap.offsetHeight||0,panels.turkish?.wrap.offsetHeight||0)-8));
   if(panels.german){panels.german.wrap.style.left=anchorX+'px';panels.german.wrap.style.top=anchorY+'px'}
   if(panels.turkish){panels.turkish.wrap.style.left=(anchorX+(panels.german?.wrap.offsetWidth||0)+3)+'px';panels.turkish.wrap.style.top=anchorY+'px'}
  }else{
   wrap.style.left=clamp(x,8,Math.max(8,main.clientWidth-wrap.offsetWidth-8))+'px';
   wrap.style.top=clamp(y,8,Math.max(8,main.clientHeight-wrap.offsetHeight-8))+'px';
  }
 };
 bar.addEventListener('pointerdown',e=>{
  if(!desktop()||e.button!==0)return;
  const w=wrap.getBoundingClientRect(),m=main.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:w.left-m.left,top:w.top-m.top,moved:false};
  bar.setPointerCapture(e.pointerId);
  wrap.style.zIndex=String(++z);
 });
 bar.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)>6){drag.moved=true;wrap.classList.add('dragging')}
  if(drag.moved)move(drag.left+dx,drag.top+dy);
 });
 function finish(e){
  if(!drag||e.pointerId!==drag.id)return;
  const moved=drag.moved;
  drag=null;wrap.classList.remove('dragging');
  if(moved){
   panel.moved=true;
   if(key==='german'||key==='turkish'){
    const first=panels.german?.wrap;
    if(first)saved.group={x:parseFloat(first.style.left),y:parseFloat(first.style.top)};
   }else saved[key]={...stateFor(key),x:parseFloat(wrap.style.left),y:parseFloat(wrap.style.top)};
   persist();
   suppressClickUntil=performance.now()+320;
  }
 }
 bar.addEventListener('pointerup',finish);
 bar.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id){drag=null;wrap.classList.remove('dragging')}});
 bar.addEventListener('keydown',e=>{
  if(!desktop()||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();const n=e.shiftKey?32:10;
  move((parseFloat(wrap.style.left)||8)+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),
       (parseFloat(wrap.style.top)||8)+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));
  panel.moved=true;
  if(key==='german'||key==='turkish'){
   const first=panels.german?.wrap;
   if(first)saved.group={x:parseFloat(first.style.left),y:parseFloat(first.style.top)};
  }else saved[key]={...stateFor(key),x:parseFloat(wrap.style.left),y:parseFloat(wrap.style.top)};
  persist();
 });
 panels[key]=panel;return panel;
}
panelFor('german','DE · Almanca soru','german');
panelFor('turkish','TR · Türkçe çeviri','turkish');
const image=panelFor('pictures','Görsel','picture');
// The floating solution has its own element. We deliberately leave the old
// modal intact as a fallback when this script cannot initialize.
const solutionBody=document.createElement('div');
solutionBody.id='floatingSolutionContent';
solutionBody.className='floating-solution-content';
card.appendChild(solutionBody);
const solutionPanel=panelFor('floatingSolutionContent','Çözüm','solution');
if(solutionPanel){
 solutionPanel.wrap.hidden=false;
 solutionPanel.wrap.classList.add('minimized');
 solutionPanel.refresh();
 solutionPanel.wrap.dataset.solutionStatus='ready';
}
window.CheckListeFloatingSolution={
 open(){
  if(!solutionPanel)return;
  solutionPanel.wrap.hidden=false;
  solutionPanel.wrap.classList.remove('minimized');
  solutionPanel.refresh();
  solutionPanel.wrap.style.removeProperty('--question-font');
  saved.solution={...stateFor('solution'),minimized:false};
  persist();queue();
 },
 render(items){
  solutionBody.replaceChildren();
  for(const item of items){
   const el=document.createElement('div');
   el.className='solution-piece'+(item.conclusion?' solution-conclusion':'');
   if(window.CheckMath)window.CheckMath.render(el,item.text);
   else el.textContent=item.text;
   solutionBody.appendChild(el);
  }
  queue();
 },
 isOpen(){return !!solutionPanel&&!solutionPanel.wrap.classList.contains('minimized')},
 onQuestionChange(q){
  if(!solutionPanel)return;
  const available=!window.CHECKLIST_PACK?.hideSolutions&&
   !(window.CHECKLIST_PACK?.onlySolvedAnswers&&!q.solution);
  solutionPanel.wrap.hidden=!available;
  solutionPanel.wrap.classList.add('minimized');
  solutionPanel.refresh();
  solutionBody.replaceChildren();
  saved.solution={...stateFor('solution'),minimized:true};
  persist();queue();
 }
};
// On the dedicated Çetin 2 page, app.js can finish before this script loads.
// In that case initialize the visibility from the currently displayed card.
const currentId=decodeURIComponent(location.hash.slice(1));
const currentQuestion=window.CHECKLIST_PACK?.questions?.find(q=>q.id===currentId)||
 window.CHECKLIST_PACK?.questions?.[0];
if(currentQuestion)window.CheckListeFloatingSolution.onQuestionChange(currentQuestion);
if(image){
 const pictures=document.getElementById('pictures');
 const visible=()=>{image.wrap.hidden=pictures.hidden;queue()};
 new MutationObserver(visible).observe(pictures,{attributes:true,attributeFilter:['hidden']});
 visible();
}
function geometry(){
 if(!desktop())return;
 const a=area.getBoundingClientRect(),root=app.getBoundingClientRect();
 main.style.setProperty('--fl-left',(a.left-root.left)+'px');
 main.style.setProperty('--fl-top',(a.top-root.top)+'px');
 main.style.setProperty('--fl-width',a.width+'px');
 main.style.setProperty('--fl-height',a.height+'px');
}
/* Content-aware card sizing.
 * The body has no inner scrollbar. Measure real rendered height at candidate
 * widths, prefer a square footprint, and only reduce font size for unusually
 * long text that otherwise exceeds the visible drawing surface.
 */
function fitPanel(panel,budget,maxHeight){
 const el=panel.wrap;
 if(el.classList.contains('minimized')){
  el.style.minHeight='0';
  el.style.removeProperty('--question-font');
  el.style.width=Math.max(128,Math.min(190,budget))+'px';
  return;
 }
 const isImage=panel.key==='picture';
 const isSolution=panel.key==='solution';
 const minWidth=Math.min(budget,isImage?170:isSolution?210:160);
 const maxWidth=Math.max(minWidth,Math.min(budget,isImage?500:isSolution?720:610));
 const steps=12;
 el.style.minHeight='0';
 let chosen=null,overflowFallback=null;
 for(const font of (isImage?[17]:isSolution?[16,15,14,13,12,11,10,9,8]:[17,16,15,14,13,12,11,10,9,8])){
  let bestFit=null;
  for(let step=0;step<=steps;step++){
   const width=Math.round(minWidth+(maxWidth-minWidth)*step/steps);
   el.style.width=width+'px';
   el.style.setProperty('--question-font',font+'px');
   const height=Math.ceil(el.getBoundingClientRect().height);
   const aspectCost=Math.abs(Math.log(Math.max(1,height)/Math.max(1,width)));
   const score=aspectCost*160;
   const candidate={width,font,height,score};
   if(height<=maxHeight){
    if(!bestFit||score<bestFit.score)bestFit=candidate;
   }else{
    const overflowScore=(height-maxHeight)*15+score;
    if(!overflowFallback||overflowScore<overflowFallback.overflowScore)
     overflowFallback={...candidate,overflowScore};
   }
  }
  // First font size that fits wins; only then optimize squareness.
  if(bestFit){chosen=bestFit;break}
 }
 chosen=chosen||overflowFallback||{width:maxWidth,font:17,height:maxHeight};
 el.style.width=chosen.width+'px';
 el.style.setProperty('--question-font',chosen.font+'px');
 const naturalHeight=Math.ceil(el.getBoundingClientRect().height);
 const squareMinimum=Math.min(chosen.width*.74,maxHeight);
 el.style.minHeight=Math.ceil(Math.max(naturalHeight,squareMinimum))+'px';
}
function layout(){
 geometry();
 if(!desktop())return;
 const german=panels.german,turkish=panels.turkish,picture=panels.picture,solution=panels.solution;
 if(!german||!turkish)return;
 // The four cards are measured as ONE row. The row's right edge is the board's
 // right edge; the question-number badge stays in its own spot on the left.
 const top=9,rightMargin=10,gap=5;
 const qid=document.getElementById('qid');
 const leftBoundary=14+(qid?Math.ceil(qid.getBoundingClientRect().width):140)+9;
 const boardWidth=main.clientWidth;
 const availableWidth=Math.max(300,boardWidth-leftBoundary-rightMargin);
 const figureVisible=!!picture&&!picture.wrap.hidden;
 const solutionVisible=!!solution&&!solution.wrap.hidden;
 const otherCount=Number(figureVisible)+Number(solutionVisible);
 const count=2+otherCount;
 const allMinimized=[german,turkish,...(figureVisible?[picture]:[]),...(solutionVisible?[solution]:[])]
  .every(p=>p.wrap.classList.contains('minimized'));
 const usable=Math.max(1,availableWidth-gap*(count-1));
 const heightBudget=Math.max(170,main.clientHeight-top-15);

 // Minimized cards have compact widths. In an expanded state, give the open
 // content its share of the available space, keeping the cards together.
 const collapsedWidth=Math.max(128,Math.min(190,usable/count));
 const optionalReserve=otherCount*collapsedWidth;
 const pairWidth=Math.max(280,usable-optionalReserve);
 const deOpen=!german.wrap.classList.contains('minimized');
 const trOpen=!turkish.wrap.classList.contains('minimized');
 const deBudget=deOpen?Math.max(165,pairWidth-(trOpen?pairWidth*.43:collapsedWidth)):collapsedWidth;
 const trBudget=trOpen?Math.max(165,pairWidth-(deOpen?pairWidth*.43:collapsedWidth)):collapsedWidth;
 fitPanel(german,Math.min(610,deBudget),heightBudget);
 fitPanel(turkish,Math.min(610,trBudget),heightBudget);
 if(figureVisible){
  const budget=picture.wrap.classList.contains('minimized')
   ?collapsedWidth:Math.min(430,Math.max(185,usable*.28));
  fitPanel(picture,budget,heightBudget);
 }
 if(solutionVisible){
  const budget=solution.wrap.classList.contains('minimized')
   ?collapsedWidth:Math.min(680,Math.max(220,usable*.39));
  fitPanel(solution,budget,heightBudget);
 }

 const row=[german,turkish,...(figureVisible?[picture]:[]),...(solutionVisible?[solution]:[])];
 let totalWidth=row.reduce((sum,p)=>sum+p.wrap.offsetWidth,0)+gap*(row.length-1);
 // If the full row is too wide, constrain each card's width rather than
 // allowing the rightmost solution panel to be clipped.
 if(totalWidth>availableWidth){
  const room=Math.max(128,(availableWidth-gap*(row.length-1))/row.length);
  for(const p of row)fitPanel(p,Math.min(p.wrap.offsetWidth,room),heightBudget);
  totalWidth=row.reduce((sum,p)=>sum+p.wrap.offsetWidth,0)+gap*(row.length-1);
 }
 const defaultX=Math.max(leftBoundary,boardWidth-rightMargin-totalWidth);
 const requested=saved.group;
 let x=requested&&Number.isFinite(requested.x)?requested.x:defaultX;
 let y=requested&&Number.isFinite(requested.y)?requested.y:top;
 x=clamp(x,8,Math.max(8,boardWidth-totalWidth-rightMargin));
 y=clamp(y,8,Math.max(8,main.clientHeight-Math.max(...row.map(p=>p.wrap.offsetHeight))-8));
 // All cards share exactly the same top edge, including the optional image
 // and solution. The user can still drag an individual image/solution later.
 let cursor=x;
 for(const p of row){
  const stored=p.key==='picture'?saved.picture:p.key==='solution'?saved.solution:null;
  const px=stored&&Number.isFinite(stored.x)?stored.x:cursor;
  const py=stored&&Number.isFinite(stored.y)?stored.y:y;
  p.wrap.style.left=clamp(px,8,Math.max(8,boardWidth-p.wrap.offsetWidth-8))+'px';
  p.wrap.style.top=clamp(py,8,Math.max(8,main.clientHeight-p.wrap.offsetHeight-8))+'px';
  cursor+=p.wrap.offsetWidth+gap;
 }
}
function queue(){
 if(queued)return;
 queued=requestAnimationFrame(()=>{queued=0;layout()});
}
document.body.classList.add('floating-questions-mode');
const textObserver=new MutationObserver(queue);
for(const key of ['german','turkish','solution'])if(panels[key])textObserver.observe(panels[key].body,{childList:true,subtree:true,characterData:true});
// Page/question labels change when navigating; their width affects the row.
const questionLabel=document.getElementById('qid');
if(questionLabel)textObserver.observe(questionLabel,{childList:true,subtree:true,characterData:true});
if(typeof ResizeObserver==='function'){
 const ro=new ResizeObserver(queue);ro.observe(area);ro.observe(left);
 if(questionLabel)ro.observe(questionLabel);
 for(const p of Object.values(panels))ro.observe(p.wrap);
}
window.addEventListener('resize',queue);queue();
})();