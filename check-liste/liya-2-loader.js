/* Liya 2 · v1.44.57. Dedicated entry point, SAME shared drawing/PDF engines.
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
  await load('./sets/liya-2/data.js?v=1.44.57');
  const p=window.CHECKLIST_PACK;
  if(!p||p.id!=='liya-2-papierkorb-prozent-checkliste-2026'||!Array.isArray(p.questions)||p.questions.length!==11)
   throw new Error('Liya 2 soruları doğrulanamadı.');
  await load('./app.js?v=1.44.46');
  await load('./pdf-export.js?v=1.44.39');
 }catch(err){
  console.error('Liya 2 açılış hatası',err);
  if(status)status.textContent='Liya 2 açılamadı: '+(err.message||String(err));
  const menu=document.getElementById('menu');
  if(menu)menu.textContent='Sorular yüklenemedi. Sayfayı Ctrl+Shift+R ile yenileyin.';
 }
})();
})();
