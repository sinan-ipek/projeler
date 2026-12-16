/* Atilla 2 · v1.44.54. Dedicated entry point, SAME shared drawing/PDF engines.
   Avoids stale global lesson-loader.js cached by browsers/CDNs.
   Other lessons remain on the regular shared loader. */
(function(){
'use strict';
const status=document.getElementById('exportStatus');
function load(src){
 return new Promise((resolve,reject)=>{
  const tag=document.createElement('script');
  tag.src=src;tag.async=false;
  tag.onload=()=>resolve();
  tag.onerror=()=>reject(new Error(src+' indirilemedi'));
  document.head.appendChild(tag);
 });
}
(async()=>{
 try{
  await load('./sets/atilla-2/data.js?v=1.44.54');
  const p=window.CHECKLIST_PACK;
  if(!p||p.id!=='atilla-2-quadratische-gleichungen-klasse-10-2026'||!Array.isArray(p.questions)||p.questions.length!==107)
   throw new Error('Atilla 2 soruları doğrulanamadı.');
  await load('./app.js?v=1.44.46');
  await load('./pdf-export.js?v=1.44.39');
 }catch(err){
  console.error('Atilla 2 açılış hatası',err);
  if(status)status.textContent='Atilla 2 açılamadı: '+(err.message||String(err));
  const menu=document.getElementById('menu');
  if(menu)menu.textContent='Sorular yüklenemedi. Sayfayı Ctrl+Shift+R ile yenileyin.';
 }
})();
})();
