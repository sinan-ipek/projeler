/* Check Liste v1.44.16 — Question number, DE, TR and optional image share one top row. */
(function(){
'use strict';
const app=document.querySelector('.app'),main=document.querySelector('.main');
const card=main?.querySelector('.card'),area=document.getElementById('boardArea'),left=document.querySelector('.left');
if(!app||!main||!card||!area||!left||document.body.classList.contains('floating-questions-mode'))return;
const desktop=()=>matchMedia('(min-width:901px)').matches;
const lessonId=new URLSearchParams(location.search).get('set')||window.CHECKLIST_PACK?.id||'default';
// New layout generation: retire stale saved vertical positions from v1.
// New arrangement generation: old saved offsets must not force a second row.
const store='check-liste-floating-v3:'+lessonId;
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
'body.floating-questions-mode .floating-question{position:absolute;z-index:21;width:min(340px,calc(100% - 24px));min-width:145px;max-width:calc(100% - 16px);display:flex;flex-direction:column;overflow:hidden;border:1px solid #dfe7df;border-radius:13px;background:#fff;box-shadow:0 10px 24px #172e2329;pointer-events:auto!important}',
'body.floating-questions-mode .floating-question[hidden]{display:none!important}',
'body.floating-questions-mode .floating-question-bar{display:flex;align-items:center;justify-content:space-between;min-height:33px;padding:4px 6px 4px 12px;gap:8px;background:#f6faf6;border-bottom:1px solid #edf1ed;cursor:grab;user-select:none;touch-action:none}',
'body.floating-questions-mode .floating-question.dragging .floating-question-bar{cursor:grabbing}',
'body.floating-questions-mode .floating-question-bar:focus-visible{outline:2px solid #5c9972;outline-offset:-2px}',
'body.floating-questions-mode .floating-question-label{font:700 11px/1.3 system-ui,sans-serif;color:#54715c;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
'body.floating-questions-mode .floating-question-toggle{display:grid;place-items:center;flex:0 0 26px;width:26px;height:24px;padding:0;border:1px solid #cfddd1;border-radius:7px;background:#fff;color:#355741;font:700 17px/1 system-ui;cursor:pointer}',
'body.floating-questions-mode .floating-question-body{overflow:auto;overscroll-behavior:contain;max-height:22dvh;min-height:0}',
'body.floating-questions-mode .floating-question.minimized .floating-question-body{display:none!important}',
'body.floating-questions-mode .floating-question.minimized .floating-question-bar{border-bottom:0}',
'body.floating-questions-mode .floating-question .question-language-card{border:0!important;box-shadow:none!important;border-radius:0!important;padding:9px 11px!important;font-size:11.5px!important;line-height:1.48!important;max-height:none!important;margin:0!important;white-space:pre-wrap;overflow-wrap:anywhere}',
'body.floating-questions-mode .floating-question .question-language-card .katex{font-size:1em}',
'body.floating-questions-mode .floating-question .question-image-card{padding:8px!important;border:0!important;border-radius:0!important;box-shadow:none!important}',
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
'body.floating-questions-mode .floating-question{position:relative!important;left:auto!important;top:auto!important;width:100%!important;min-width:0!important;max-width:none!important;background:#fff;border:1px solid #dfe7df;border-radius:12px;box-shadow:0 4px 13px #12281b1a;overflow:hidden}',
'body.floating-questions-mode .floating-question[hidden]{display:none!important}',
'body.floating-questions-mode .floating-question-bar{display:flex;justify-content:space-between;align-items:center;padding:7px 10px;background:#f5faf5;gap:8px}',
'body.floating-questions-mode .floating-question-label{font:700 12px system-ui;color:#426751}',
'body.floating-questions-mode .floating-question-toggle{padding:4px 10px;background:#fff;border:1px solid #d2e0d4;border-radius:7px}',
'body.floating-questions-mode .floating-question.minimized .floating-question-body{display:none!important}',
'body.floating-questions-mode .floating-question .question-language-card{border:0!important;box-shadow:none!important;font-size:14px!important;line-height:1.5!important;padding:10px!important}',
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
 const button=document.createElement('button');button.type='button';button.className='floating-question-toggle';
 const body=document.createElement('div');body.className='floating-question-body';
 content.parentNode.insertBefore(wrap,content);body.append(content);bar.append(name,button);wrap.append(bar,body);
 const pref=stateFor(key),panel={wrap,bar,body,button,key,moved:Number.isFinite(pref.x)&&Number.isFinite(pref.y)};
 wrap.classList.toggle('minimized',pref.minimized!==false);
 function refresh(){
  const minimized=wrap.classList.contains('minimized');
  button.textContent=minimized?'▢':'−';button.title=minimized?'Aç':'Küçült';
  button.setAttribute('aria-expanded',String(!minimized));
  button.setAttribute('aria-label',label+(minimized?' penceresini aç':' penceresini küçült'));
 }
 refresh();
 button.addEventListener('click',e=>{
  e.stopPropagation();wrap.classList.toggle('minimized');
  saved[key]={...stateFor(key),minimized:wrap.classList.contains('minimized')};
  refresh();persist();queue();
 });
 wrap.addEventListener('pointerdown',()=>{wrap.style.zIndex=String(++z)},{passive:true});
 let drag=null;
 const move=(x,y)=>{
  wrap.style.left=clamp(x,8,Math.max(8,main.clientWidth-wrap.offsetWidth-8))+'px';
  wrap.style.top=clamp(y,8,Math.max(8,main.clientHeight-wrap.offsetHeight-8))+'px';
 };
 bar.addEventListener('pointerdown',e=>{
  if(!desktop()||e.button!==0||e.target===button||button.contains(e.target))return;
  e.preventDefault();const w=wrap.getBoundingClientRect(),m=main.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:w.left-m.left,top:w.top-m.top};
  bar.setPointerCapture(e.pointerId);wrap.classList.add('dragging');wrap.style.zIndex=String(++z);
 });
 bar.addEventListener('pointermove',e=>{if(drag&&e.pointerId===drag.id)move(drag.left+e.clientX-drag.x,drag.top+e.clientY-drag.y)});
 function finish(e){
  if(!drag||e.pointerId!==drag.id)return;
  drag=null;wrap.classList.remove('dragging');panel.moved=true;
  saved[key]={...stateFor(key),x:parseFloat(wrap.style.left),y:parseFloat(wrap.style.top)};persist();
 }
 bar.addEventListener('pointerup',finish);bar.addEventListener('pointercancel',finish);
 bar.addEventListener('keydown',e=>{
  if(!desktop()||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();const n=e.shiftKey?32:10;
  move((parseFloat(wrap.style.left)||8)+(e.key==='ArrowLeft'?-n:e.key==='ArrowRight'?n:0),
       (parseFloat(wrap.style.top)||8)+(e.key==='ArrowUp'?-n:e.key==='ArrowDown'?n:0));
  panel.moved=true;saved[key]={...stateFor(key),x:parseFloat(wrap.style.left),y:parseFloat(wrap.style.top)};persist();
 });
 panels[key]=panel;return panel;
}
panelFor('german','DE · Almanca soru','german');
panelFor('turkish','TR · Türkçe çeviri','turkish');
const image=panelFor('pictures','Görsel','picture');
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
function layout(){
 geometry();if(!desktop())return;
 const german=panels.german,turkish=panels.turkish,picture=panels.picture;
 if(!german||!turkish)return;
 // Single TOP row: question number -> German -> Turkish -> optional figure.
 // Position cards after the ACTUAL width of the changing question-number badge.
 const gap=12,top=9,left=14;
 const qid=document.getElementById('qid');
 const idWidth=qid?Math.ceil(qid.getBoundingClientRect().width):140;
 const visible=['german','turkish','picture'].filter(key=>panels[key]&&!panels[key].wrap.hidden);
 const firstX=left+idWidth+gap;
 const usable=Math.max(1,main.clientWidth-firstX-left-gap*Math.max(0,visible.length-1));
 const width=Math.min(580,Math.max(145,Math.floor(usable/Math.max(1,visible.length))));
 for(const key of visible)panels[key].wrap.style.width=width+'px';
 let cursorX=firstX;
 const defaults={};
 for(const key of visible){
  defaults[key]={x:cursorX,y:top};
  cursorX+=panels[key].wrap.offsetWidth+gap;
 }
 for(const [key,p]of Object.entries(panels)){
  if(p.wrap.hidden)continue;
  const pref=p.moved?stateFor(key):defaults[key];
  const px=Number.isFinite(Number(pref.x))?Number(pref.x):left;
  const py=Number.isFinite(Number(pref.y))?Number(pref.y):top;
  p.wrap.style.left=clamp(px,8,Math.max(8,main.clientWidth-p.wrap.offsetWidth-8))+'px';
  p.wrap.style.top=clamp(py,8,Math.max(8,main.clientHeight-p.wrap.offsetHeight-8))+'px';
 }
}
function queue(){
 if(queued)return;
 queued=requestAnimationFrame(()=>{queued=0;layout()});
}
document.body.classList.add('floating-questions-mode');
const textObserver=new MutationObserver(queue);
for(const key of ['german','turkish'])if(panels[key])textObserver.observe(panels[key].body,{childList:true,subtree:true,characterData:true});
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